import { COMPONENTS } from "./boards.ts";
import { open, type Point } from "./browser.ts";
import { fail, type Look, readArgs, showDemo, type Subject } from "./showcase.ts";

// 逐个打开示例，查每个组件都该做到的几样。一个组件打印一行，最后写明细：
//   node scripts/check-demos.ts                  全部组件，大约十分钟
//   node scripts/check-demos.ts dialog popover   只查这几个
// 溢出：720、1104、1440 宽时示例比窗口宽。名字：按钮、链接、输入控件在读屏树里没有名字。
// 焦点：聚焦能用的按钮按回车，弹出来的再按 Esc 关掉，每一步之后焦点不能掉到 body。
// 报错：控制台里的。对比度：浅色深色下文字低于 4.5（大字 3）的，只列出来，要看设计是不是就这样。
// 前四样有问题时以 1 退出。还可以写 --port 5201、--platform windows（both 是两个平台各查一遍）。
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

/** 要有名字的角色。前面是标准的，后面几个是 Chrome 给原生控件起的 */
const CONTROLS = new Set([
  ...["button", "link", "textbox", "searchbox", "combobox", "listbox", "checkbox", "radio"],
  ...["switch", "slider", "spinbutton", "menuitem", "menuitemcheckbox", "menuitemradio", "tab"],
  ...["option", "treeitem", "DisclosureTriangle", "ColorWell", "Date", "DateTime", "InputTime"],
]);

/** 能用的按钮，按在页面里的顺序 */
const listButtons = (id: string) =>
  [...document.querySelectorAll(`#${CSS.escape(id)} :is(button, [role=button])`)].filter(
    (button) =>
      button.checkVisibility({ visibilityProperty: true }) &&
      !button.matches(":disabled, [aria-disabled=true]") &&
      !button.closest("[inert]"),
  );

/** 里面用方向键走，所以大多数是 tabindex="-1" */
const COMPOSITE =
  "[role=toolbar], [role=tablist], [role=radiogroup], [role=grid], [role=tree], [role=listbox], [role=menubar], [role=menu]";

/**
 * 在页面里执行：先按哪个后按哪个。同一个示例里长得一样的轮着来，
 * 日历的几十天、侧边栏的几十行按不完时，漏掉的都是重复的
 */
const sortButtons = (buttons: Element[], id: string) => {
  const rows = [...(document.getElementById(id)?.children ?? [])];
  const seen = new Map<string, number>();
  return buttons
    .map((button, index) => {
      const key = `${rows.findIndex((row) => row.contains(button))} ${button.className}`;
      const round = seen.get(key) ?? 0;
      seen.set(key, round + 1);
      return { index, round };
    })
    .sort((a, b) => a.round - b.round)
    .map(({ index }) => index);
};

/** 在页面里执行：现在的样子，按之前和之后不一样就说明按钮起了作用 */
const snapshot = () =>
  location.href +
  document.body.innerHTML.replace(/ (?:tabindex|style|data-focus[\w-]*)="[^"]*"/g, "");

/** 在页面里执行：对比度不够的文字，颜色一样的只列一处 */
const findLowContrast = (id: string) => {
  const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });
  if (!canvas) return [];
  type Color = [number, number, number, number];
  const known = new Map<string, Color>();
  /** 颜色可能写成 oklch()、color-mix()，画出来再读 */
  const read = (color: string): Color => {
    let value = known.get(color);
    if (!value) {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0, a = 0] = canvas.getImageData(0, 0, 1, 1).data;
      value = [r, g, b, a / 255];
      known.set(color, value);
    }
    return value;
  };
  const over = ([r, g, b, a]: Color, [br, bg, bb]: Color): Color => [
    r * a + br * (1 - a),
    g * a + bg * (1 - a),
    b * a + bb * (1 - a),
    1,
  ];
  const luminance = (color: Color) => {
    const [r = 0, g = 0, b = 0] = color.slice(0, 3).map((value) => {
      const part = value / 255;
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const hex = (color: Color) =>
    `#${color
      .slice(0, 3)
      .map((value) => Math.round(value).toString(16).padStart(2, "0"))
      .join("")}`;

  const found = new Map<string, string>();
  const check = (element: Element, color: string, text: string) => {
    // 底下一层层叠上来，直到不透明的为止。带图片、渐变的算不准，不算
    const layers: Color[] = [];
    let opacity = 1;
    for (let one: Element | null = element; one; one = one.parentElement) {
      const style = getComputedStyle(one);
      if (style.backgroundImage !== "none") return;
      const background = read(style.backgroundColor);
      layers.push(background);
      opacity *= Number(style.opacity);
      if (background[3] === 1) break;
    }
    const ground = layers.reduceRight<Color>(
      (below, layer) => over(layer, below),
      [255, 255, 255, 1],
    );
    const [r, g, b, a] = read(color);
    if (a === 0) return;
    const front = over([r, g, b, a * opacity], ground);
    const [one, two] = [luminance(front), luminance(ground)];
    const ratio = (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
    const { fontSize, fontWeight } = getComputedStyle(element);
    const size = parseFloat(fontSize);
    const isLarge = size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700);
    if (ratio >= (isLarge ? 3 : 4.5) - 0.01) return;
    const key = `${hex(front)} 在 ${hex(ground)} 上只有 ${ratio.toFixed(2)}`;
    if (!found.has(key)) found.set(key, `“${text.trim().replace(/\s+/g, " ").slice(0, 16)}”`);
  };

  const roots = document.querySelectorAll(`#${CSS.escape(id)}, body > :not(#root)`);
  const disabled = ":disabled, [aria-disabled=true], [data-disabled], [inert]";
  /** 禁用的控件，标题和说明也跟着变浅。它们可能写在外面，用 id 指过来 */
  const words = [...document.querySelectorAll(disabled)].flatMap((control) => [
    ...((control as HTMLInputElement).labels ?? []),
    ...["aria-labelledby", "aria-describedby"]
      .flatMap((name) => control.getAttribute(name)?.split(" ") ?? [])
      .map((one) => document.getElementById(one)),
  ]);
  for (const element of [...roots].flatMap((root) => [root, ...root.querySelectorAll("*")])) {
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (element.closest(`${disabled}, svg, .sr-only`)) continue;
    if (words.some((word) => word?.contains(element))) continue;
    const { width, height } = element.getBoundingClientRect();
    if (width < 3 || height < 3) continue;
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      const isEmpty = !element.value;
      const style = getComputedStyle(element, isEmpty ? "::placeholder" : undefined);
      const text = isEmpty ? element.placeholder : element.value;
      if (text && /text|search|url|tel|email|number|textarea/.test(element.type))
        check(element, style.color, text);
      continue;
    }
    const text = [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.nodeValue ?? "")
      .join("");
    if (text.trim()) check(element, getComputedStyle(element).color, text);
  }
  return [...found].map(([key, where]) => `${where} ${key}`);
};

const { subjects, looks, base } = readArgs();
if (subjects.some(({ kind }) => kind === "screen")) fail("只查组件的示例，不查整屏");
const page = await open(undefined, { scale: 1 });

/** 读屏树里没有名字的控件 */
async function findUnnamed(): Promise<string[]> {
  const { nodes } = await page.send("Accessibility.getFullAXTree");
  const found: string[] = [];
  for (const { ignored, role, name, backendDOMNodeId } of nodes) {
    if (ignored || !CONTROLS.has(role?.value) || name?.value?.trim()) continue;
    const { object } = await page.send("DOM.resolveNode", { backendNodeId: backendDOMNodeId });
    const { result } = await page.send("Runtime.callFunctionOn", {
      functionDeclaration: "function () { return window.describeElement(this); }",
      objectId: object.objectId,
      returnByValue: true,
    });
    found.push(`${role.value} 没有名字：${result.value}`);
  }
  return found;
}

type Note = (kind: Kind, text: string) => void;

/** 逐个按按钮，记下掉了焦点的。返回按了几个、一共几个 */
async function pressButtons(subject: Subject, look: Look, note: Note): Promise<[number, number]> {
  const { name } = subject;
  const { evaluate, settle, press } = page;
  const buttons = `(${listButtons})(${JSON.stringify(name)})`;
  /** 焦点在 body 上，等一秒也没有回来 */
  const isLost = () =>
    page
      .waitFor(() => document.activeElement && document.activeElement !== document.body, 1000)
      .then(
        () => false,
        () => true,
      );
  const busy = () => evaluate(() => document.querySelectorAll("[aria-busy=true]").length);
  const order: number[] = await evaluate(`(${sortButtons})(${buttons}, ${JSON.stringify(name)})`);
  /** 一打开就在的，前面已经记过了 */
  const unnamed = new Set(await findUnnamed());
  const start = Date.now();
  for (const [count, index] of order.entries()) {
    if (Date.now() - start > LIMIT) return [count, order.length];
    const [before, busyBefore] = [await evaluate(snapshot), await busy()];
    const target: { which: string; spot?: Point } | undefined = await evaluate(`(() => {
      const button = ${buttons}[${index}];
      button?.focus({ focusVisible: true });
      if (!button || document.activeElement !== button) return undefined;
      const which = window.describeElement(button);
      if (button.tabIndex >= 0 || button.closest("${COMPOSITE}")) return { which };
      const { x, y, width, height } = button.getBoundingClientRect();
      return { which, spot: { x: x + width / 2, y: y + height / 2 } };
    })()`);
    // 要鼠标移上去才出现的这类，聚焦不上就跳过
    if (!target) continue;
    const { which, spot } = target;
    // 键盘走不到的用鼠标点，例如数字框的加减、输入框里的清除
    if (spot) await page.click(spot);
    else await press("Enter");
    await settle(3000);
    // 转圈的等它转完，常见的是转完按钮禁用了，焦点就掉了
    if ((await busy()) > busyBefore)
      await page
        .waitFor(
          (count: number) => document.querySelectorAll("[aria-busy=true]").length <= count,
          4000,
          busyBefore,
        )
        .then(() => settle(1000))
        .catch(() => {});
    const lost = await isLost();
    if (lost) note("焦点", `${spot ? "点了" : "按回车"}以后掉到 body：${which}`);
    if ((await evaluate(snapshot)) === before) continue;
    // 弹出来的里面也要有名字，关掉以后焦点要回来
    for (const text of await findUnnamed()) {
      if (!unnamed.has(text)) note("名字", `${text}（按了 ${which} 以后）`);
      unnamed.add(text);
    }
    if (!lost) {
      await press("Escape");
      await settle(3000);
      if (await isLost()) note("焦点", `按了以后再按 Esc，掉到 body：${which}`);
    }
    // 弹出来又关掉的，和按之前一样，不用重新打开
    if ((await evaluate(snapshot)) !== before) await showDemo(page, base, subject, look);
  }
  return [order.length, order.length];
}

type Result = { found: Map<Kind, Set<string>>; pressed: number; total: number };
/** 有没有该改的。对比度只列出来 */
const isBad = ({ found }: Result) =>
  [...found].some(([kind, texts]) => kind !== "对比度" && texts.size);

/** 查一个组件，还没做的返回空 */
async function check(subject: Subject, look: Look): Promise<Result | undefined> {
  const { name } = subject;
  // 同样的话只记一次
  const found = new Map(KINDS.map((kind) => [kind, new Set<string>()]));
  const note: Note = (kind, text) => void found.get(kind)?.add(text);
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
    for (const text of await findUnnamed()) note("名字", text);
    for (const scheme of ["dark", "light"] as const) {
      await showDemo(page, base, subject, { ...look, scheme });
      for (const text of await page.evaluate(findLowContrast, name))
        note("对比度", `${scheme === "dark" ? "深色" : "浅色"}，${text}`);
    }
    [pressed, total] = await pressButtons(subject, look, note);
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
