import { COMPONENTS } from "./boards.ts";
import { open } from "./browser.ts";
import { findLowContrast, findUnnamed, pressButtons } from "./checks.ts";
import { fail, type Look, readArgs, showDemo, type Subject } from "./showcase.ts";

// 逐个打开示例，查每个组件都该做到的几样。一个组件打印一行，最后写明细：
//   node scripts/check-demos.ts                  全部组件，大约十分钟
//   node scripts/check-demos.ts dialog popover   只查这几个
// 溢出：720、1104、1440 宽时示例比窗口宽。名字：按钮、链接、输入控件在读屏树里没有名字。
// 焦点：聚焦能用的按钮按回车，弹出来的再按 Esc 关掉，每一步之后焦点不能掉到 body。
// 报错：控制台里的。对比度：浅色深色下文字低于 4.5（大字 3）的，只列出来，要看设计是不是就这样。
// 除了只列出来的，有问题时以 1 退出。还可以写 --port 5201、--platform windows（both 是两个平台各查一遍）。
// 查的时候有人保存了文件，页面会热更新，带出假的报错和掉焦点，这样的会重来一遍。

const WIDTHS = [1104, 720, 1440];
/** 一个组件最多按多久的按钮，单位毫秒 */
const LIMIT = 45_000;
/** 一个组件的同一类问题最多写几条 */
const MOST = 8;

type Kind = "溢出" | "名字" | "焦点" | "报错" | "对比度";
const KINDS: readonly Kind[] = ["溢出", "名字", "焦点", "报错", "对比度"];

/** 在页面里执行：示例比窗口宽时，返回宽出多少、是谁撑出去的 */
const findOverflow = (id: string) => {
  const main = document.querySelector("main");
  const extra = main ? main.scrollWidth - main.clientWidth : 0;
  if (!main || extra <= 0) return "";
  const edge = main.getBoundingClientRect().left + main.clientWidth;
  /** 外面有一层自己会裁掉或滚动的，就不是它撑出去的 */
  const isClipped = (element: Element) => {
    for (let outer = element.parentElement; outer && outer !== main; outer = outer.parentElement)
      if (getComputedStyle(outer).overflowX !== "visible") return true;
    return false;
  };
  const culprit = [...document.querySelectorAll(`#${CSS.escape(id)} *`)]
    .filter((element) => element.getBoundingClientRect().right > edge + 0.5 && !isClipped(element))
    // 从外往里找到最后一个，它里面的都没有伸出去
    .at(-1);
  return `宽出 ${extra}px${culprit ? `，${window.describeElement(culprit)}` : ""}`;
};

const { subjects, looks, base } = readArgs();
if (subjects.some(({ kind }) => kind === "screen")) fail("只查组件的示例，不查整屏");
const page = await open(undefined, { scale: 1 });

type Result = { found: Map<Kind, Set<string>>; pressed: number; total: number };
/** 有没有该改的。对比度只列出来 */
const isBad = ({ found }: Result) =>
  [...found].some(([kind, texts]) => kind !== "对比度" && texts.size);

/** 查一个组件，还没做的返回空 */
async function check(subject: Subject, look: Look): Promise<Result | undefined> {
  const { name } = subject;
  // 同样的话只记一次
  const found = new Map(KINDS.map((kind) => [kind, new Set<string>()]));
  const note = (kind: Kind, text: string) => void found.get(kind)?.add(text);
  const root = `#${name}`;
  let [pressed, total] = [0, 0];
  page.errors.length = 0;
  page.logs.length = 0;
  try {
    await showDemo(page, base, subject, look);
    const isTodo = await page.evaluate(
      (id: string) => /^.+\s+还没做。$/.test(document.getElementById(id)?.innerText ?? ""),
      name,
    );
    if (isTodo) return undefined;
    for (const width of WIDTHS) {
      await page.resize({ width });
      await page.settle(2000);
      const text = await page.evaluate(findOverflow, name);
      if (text) note("溢出", `${width} 宽时${text}`);
    }
    for (const text of await findUnnamed(page)) note("名字", text);
    for (const scheme of ["dark", "light"] as const) {
      await showDemo(page, base, subject, { ...look, scheme });
      for (const text of await page.evaluate(findLowContrast, root))
        note("对比度", `${scheme === "dark" ? "深色" : "浅色"}，${text}`);
    }
    [pressed, total] = await pressButtons(page, {
      root,
      limit: LIMIT,
      reopen: () => showDemo(page, base, subject, look),
      // 示例里有很多只给人看样子的按钮，按了没反应不算
      note: (kind, text) => kind !== "没反应" && note(kind, text),
    });
  } catch (error) {
    note("报错", (error as Error).message);
    // 可能是页面正在重新加载，等它打开，下面才看得出来
    await page.settle();
  }
  for (const text of page.errors) note("报错", text);
  return { found, pressed, total };
}

/** 查的时候页面热更新过、重新加载过，组件会重新来过：掉焦点、报错可能是它带出来的 */
const isDoubtful = ({ found }: Result) =>
  Boolean(found.get("焦点")?.size || found.get("报错")?.size) &&
  page.logs.some((text) => /^\[vite\] (?!connect)|^页面重新加载了/.test(text));

const everything = COMPONENTS.map(({ name }): Subject => ({ kind: "demo", name }));
// 深浅色每次都查，命令行里只有平台有用
const variants = looks.filter(({ scheme }) => scheme === looks[0]?.scheme);
const report = new Map<string, Result>();
for (const subject of subjects.length ? subjects : everything)
  for (const look of variants) {
    const start = Date.now();
    const name = subject.name + (variants.length > 1 ? `（${look.platform}）` : "");
    const label = name.padEnd(18);
    let result = await check(subject, look);
    for (let tries = 0; tries < 2 && result && isDoubtful(result); tries++)
      result = await check(subject, look);
    if (!result) {
      console.log(`${label} 还没做`);
      continue;
    }
    report.set(name, result);
    const { found, pressed, total } = result;
    const counts = [...found].filter(([, texts]) => texts.size);
    const summary = counts.map(([kind, texts]) => `${kind} ${texts.size}`).join("，") || "没有问题";
    const seconds = ((Date.now() - start) / 1000).toFixed(1);
    const all = pressed < total ? `，一共 ${total} 个，时间到了` : "";
    const updated = isDoubtful(result) ? "，查的时候页面一直在热更新，不一定准" : "";
    console.log(`${label} ${summary}（按了 ${pressed} 个按钮${all}，${seconds} 秒${updated}）`);
  }
await page.close();

for (const [name, { found }] of report) {
  const lines = [...found].flatMap(([kind, texts]) => [
    ...[...texts].slice(0, MOST).map((text) => `  ${kind}  ${text}`),
    ...(texts.size > MOST ? [`  ${kind}  还有 ${texts.size - MOST} 条`] : []),
  ]);
  if (lines.length) console.log(`\n${name}\n${lines.join("\n")}`);
}
const failed = [...report].filter(([, result]) => isBad(result)).map(([name]) => name);
const names = failed.length ? `：${failed.join("、")}` : "";
console.log(`\n查了 ${report.size} 个组件，${failed.length} 个有问题${names}`);
if (failed.length) process.exitCode = 1;
