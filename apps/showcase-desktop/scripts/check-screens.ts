import { SCREEN_NAMES } from "../src/layouts/names.ts";
import { open } from "./browser.ts";
import { findLowContrast, findUnnamed, pressButtons } from "./checks.ts";
import { fail, type Look, readArgs, screenSetup, showScreen, type Subject } from "./showcase.ts";

// 逐屏打开，查每一屏都该做到的几样。一屏打印一行，最后写明细：
//   node scripts/check-screens.ts                                做好的全部，一屏一两分钟
//   node scripts/check-screens.ts layout:主窗口_双栏 layout:账号   只查这几屏
//   node scripts/check-screens.ts --quick                        只看不按，一屏十来秒
// 版面：两个平台、三档大小下，控件和文字有没有被裁掉又滚不出来，控件有没有被别的东西挡住。
// 标题：不是正好一个 h1。名字：按钮、链接、输入控件在读屏树里没有名字。
// Tab：一直按 Tab 走一圈，停在看不见的东西上，或者看不出焦点在哪。
// 没反应：能用的按钮按了、内容里弹出的菜单点了，页面没有变。焦点：按了以后、关掉弹出来的以后掉到 body。
// 报错：控制台里的。对比度、截断：低于 4.5 的文字、显示不全的文字，只列出来，要看设计是不是就这样。
// 按钮只在一个平台上按，默认是画板上画的那个，--platform both 两个都按。还可以写 --port 5201、
// --menus（标题栏、菜单栏弹出的菜单也逐项点）。

/** 一屏最多按多久的按钮，单位毫秒 */
const LIMIT = 150_000;
/** 一屏的同一类问题最多写几条 */
const MOST = 12;
/** 一圈最多按多少下 Tab */
const STOPS = 150;
const NAMES = { mac: "macOS", windows: "Windows" };

type Kind = "报错" | "标题" | "版面" | "名字" | "Tab" | "焦点" | "没反应" | "对比度" | "截断";
const KINDS: readonly Kind[] = [
  ...(["报错", "标题", "版面", "名字", "Tab", "焦点", "没反应"] as const),
  ...(["对比度", "截断"] as const),
];
/** 只列出来，不算有问题 */
const LISTED: readonly Kind[] = ["对比度", "截断"];

/** 在页面里执行：被裁掉又滚不出来的、点不到的，和用省略号截断的 */
const findMisplaced = () => {
  type Box = { left: number; top: number; right: number; bottom: number };
  const found: { kind: "版面" | "截断"; text: string }[] = [];
  const controls =
    "a[href], button, input, select, textarea, [role=button], [role=tab], [role=option], [role=row], [role=treeitem], [role^=menuitem], [role=checkbox], [role=radio], [role=switch], [role=slider], [role=combobox]";
  /** 开着对话框时，底下的本来就点不到 */
  const modal = document.querySelector("[data-modal][data-open]");
  const isMoved = ({ transform, filter, contain, willChange }: CSSStyleDeclaration) =>
    transform !== "none" ||
    filter !== "none" ||
    /paint|layout/.test(contain) ||
    /transform/.test(willChange);

  /** 沿着外面一层层看，露出来的是哪一块。能滚出来的按滚动区算，被裁掉的写进 cut */
  const reveal = (element: Element, box: Box, isText: boolean) => {
    const { fontSize, position } = getComputedStyle(element);
    // 字的外框比行高大一点，不算裁掉
    const spare = { x: 1, y: isText ? Number.parseFloat(fontSize) * 0.15 + 1 : 1 };
    // DOMRect 展不开，一个个取
    const { left, top, right, bottom } = box;
    let shown = { left, top, right, bottom };
    let placed = isText ? "static" : position;
    for (
      let outer = isText ? element : element.parentElement;
      outer && outer !== document.documentElement;
      outer = outer.parentElement
    ) {
      const style = getComputedStyle(outer);
      // 绝对定位的，只归定位它的那一层和更外面的裁
      if (placed === "fixed" && !isMoved(style)) continue;
      if (placed === "absolute" && style.position === "static" && !isMoved(style)) continue;
      placed = style.position;
      const rect = outer.getBoundingClientRect();
      const area = {
        left: rect.left + outer.clientLeft,
        top: rect.top + outer.clientTop,
        right: rect.left + outer.clientLeft + outer.clientWidth,
        bottom: rect.top + outer.clientTop + outer.clientHeight,
      };
      for (const axis of ["x", "y"] as const) {
        const isX = axis === "x";
        const overflow = isX ? style.overflowX : style.overflowY;
        // 行内元素没有宽高，也不裁东西
        if (overflow === "visible" || style.display === "inline") continue;
        const [from, to] = isX ? (["left", "right"] as const) : (["top", "bottom"] as const);
        // 收起来的一块，里面的本来就不露出来
        if (area[to] - area[from] < 2) return { shown: undefined };
        const extra = Math.max(area[from] - shown[from], shown[to] - area[to]);
        const canScroll =
          /auto|scroll/.test(overflow) &&
          (isX ? outer.scrollWidth > outer.clientWidth : outer.scrollHeight > outer.clientHeight);
        if (extra > spare[axis] && !canScroll) {
          const isFolded = isX
            ? style.textOverflow === "ellipsis"
            : style.webkitLineClamp !== "none";
          return { cut: Math.round(extra), axis, by: outer, isFolded };
        }
        shown = {
          ...shown,
          [from]: Math.max(shown[from], area[from]),
          [to]: Math.min(shown[to], area[to]),
        };
        // 滚到外面去了
        if (shown[to] - shown[from] < 1) return { shown: undefined };
      }
    }
    return { shown };
  };

  for (const element of document.body.querySelectorAll("*")) {
    const isControl = element.matches(controls);
    const words = [...element.childNodes].filter(
      (node) => node.nodeType === Node.TEXT_NODE && node.nodeValue?.trim(),
    );
    if (!isControl && !words.length) continue;
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (element.closest("svg, .sr-only, [aria-hidden=true]")) continue;
    if (modal && !modal.contains(element) && !element.closest("[data-floating]")) continue;
    const boxes: [Box, boolean][] = [];
    if (isControl) boxes.push([element.getBoundingClientRect(), false]);
    for (const node of words) {
      const range = document.createRange();
      range.selectNodeContents(node);
      boxes.push([range.getBoundingClientRect(), true]);
    }
    for (const [box, isText] of boxes) {
      if (box.right - box.left < 2 || box.bottom - box.top < 2) continue;
      const { shown, cut, axis, by, isFolded } = reveal(element, box, isText);
      const which = window.describeElement(element);
      if (by) {
        const side = axis === "x" ? "左右" : "上下";
        const text = isFolded
          ? `${which} 少了 ${cut}px`
          : `${which} ${side}被裁掉 ${cut}px，裁它的是 ${window.describeElement(by).split(">")[0]}>`;
        found.push({ kind: isFolded ? "截断" : "版面", text });
        break;
      }
      if (!shown || isText) continue;
      if (
        shown.right > innerWidth + 1 ||
        shown.bottom > innerHeight + 1 ||
        shown.left < -1 ||
        shown.top < -1
      ) {
        found.push({ kind: "版面", text: `${which} 伸到窗口外面` });
        break;
      }
      if (getComputedStyle(element).pointerEvents === "none") continue;
      const top = document.elementFromPoint(
        (shown.left + shown.right) / 2,
        (shown.top + shown.bottom) / 2,
      );
      if (!top || element.contains(top) || top.contains(element)) continue;
      // 控件的标题也能点；弹出来的盖在上面是应该的
      if (top.closest("label")?.contains(element) || top.closest("[data-floating]")) continue;
      found.push({ kind: "版面", text: `${which} 被 ${window.describeElement(top)} 挡住` });
      break;
    }
  }
  const { scrollWidth, scrollHeight } = document.documentElement;
  if (scrollWidth > innerWidth || scrollHeight > innerHeight)
    found.push({ kind: "版面", text: `整页能滚动，内容有 ${scrollWidth}×${scrollHeight}` });
  return found;
};

/** 在页面里执行：标题是不是正好一个 h1。画整个桌面的，标题在窗口的框里 */
const findHeadings = () => {
  const titles = [...document.querySelectorAll("h1")].filter((title) => title.checkVisibility());
  if (titles.length === 1 || (!titles.length && document.querySelector("iframe"))) return "";
  const texts = titles.map((title) => `“${title.textContent?.trim()}”`);
  return texts.length ? `有 ${texts.length} 个 h1：${texts.join("、")}` : "没有 h1";
};

type Walk = { seen: Set<Element>; last?: Element; focused?: string };
declare global {
  interface Window {
    tabWalk?: Walk;
  }
}

/** 在页面里执行：按过一次 Tab 以后看停在哪。前一个有没有画出焦点，要等焦点走了才比得出来 */
const lookAtStop = () => {
  const walk = (window.tabWalk ??= { seen: new Set() });
  /** 它自己、外面两层、里面一层画成什么样，伪元素也算 */
  const draw = (element: Element) =>
    [element, element.parentElement, element.parentElement?.parentElement, ...element.children]
      .slice(0, 12)
      .flatMap((one) =>
        one
          ? [undefined, "::before", "::after"].map((part) => {
              const style = getComputedStyle(one, part);
              // 没画出来的描边，浏览器在聚焦时也会改它的颜色，不能算
              const outline = style.outlineStyle !== "none" && style.outline + style.outlineOffset;
              const border =
                style.borderStyle !== "none" && style.borderWidth !== "0px" && style.borderColor;
              const { boxShadow, backgroundColor, color, textDecoration, opacity } = style;
              return [
                outline,
                border,
                boxShadow,
                backgroundColor,
                color,
                textDecoration,
                opacity,
              ].join();
            })
          : [],
      )
      .join("|");
  const problems: string[] = [];
  const { last, focused, seen } = walk;
  const now = document.activeElement;
  if (last?.isConnected && last !== now && draw(last) === focused)
    problems.push(`看不出焦点停在 ${window.describeElement(last)}`);
  Object.assign(walk, { last: undefined, focused: undefined });
  if (!now || now === document.body) return { problems, done: seen.size > 0 };
  // 桌面上的窗口是另外一屏，不走进去
  if (seen.has(now) || now instanceof HTMLIFrameElement) return { problems, done: true };
  seen.add(now);
  const { left, top, right, bottom } = now.getBoundingClientRect();
  const isShown =
    now.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    right - left > 1 &&
    bottom - top > 1 &&
    right > 0 &&
    bottom > 0 &&
    left < innerWidth &&
    top < innerHeight;
  if (isShown) Object.assign(walk, { last: now, focused: draw(now) });
  else problems.push(`停在看不见的 ${window.describeElement(now)}`);
  return { problems, done: false };
};

const { subjects, looks, base, quick, menus } = readArgs();
if (subjects.some(({ kind }) => kind === "demo")) fail("只查整屏，组件用 check-demos.ts");
const page = await open(undefined, { scale: 1 });

type Result = { found: Map<Kind, Set<string>>; stops: number; pressed: number; total: number };
const isBad = ({ found }: Result) =>
  [...found].some(([kind, texts]) => !LISTED.includes(kind) && texts.size);

/** 查一屏，还没做的返回空 */
async function check(subject: Subject, look: Look): Promise<Result | undefined> {
  const found = new Map(KINDS.map((kind) => [kind, new Set<string>()]));
  const note = (kind: Kind, text: string) => void found.get(kind)?.add(text);
  let [stops, pressed, total] = [0, 0, 0];
  page.errors.length = 0;
  page.logs.length = 0;
  try {
    const setup = await screenSetup(page, base, subject.name);
    const { width, height } = setup;
    const own = { width, height };
    const platform = look.platform ?? setup.platform ?? "mac";
    const reopen = (change: Partial<Look> = {}) =>
      showScreen(page, base, subject, { ...look, platform, ...change }, own);

    /** 同一个问题在哪几种情形下有 */
    const places = new Map<string, string[]>();
    const sizes = [
      own,
      { width: 720, height: 480 },
      { width: 1104, height: 688 },
      { width: 1440, height: 900 },
    ]
      .filter((size, index, all) => setup.resizable || index === 0)
      .filter(
        (size, index, all) =>
          all.findIndex((one) => one.width === size.width && one.height === size.height) === index,
      );
    for (const one of setup.platformFixed ? [platform] : (["mac", "windows"] as const)) {
      await reopen({ platform: one });
      for (const size of sizes) {
        await page.resize(size);
        await page.settle(2000);
        for (const { kind, text } of await page.evaluate(findMisplaced)) {
          // 截断只看画板上的大小，窗口小了本来就会
          if (kind === "截断") {
            if (size === own) note(kind, `${NAMES[one]}：${text}`);
            continue;
          }
          places.set(text, [
            ...(places.get(text) ?? []),
            `${NAMES[one]} ${size.width}×${size.height}`,
          ]);
        }
      }
    }
    for (const [text, where] of places) note("版面", `${text}（${where.join("、")}）`);

    for (const scheme of ["dark", "light"] as const) {
      await reopen({ scheme });
      for (const text of await page.evaluate(findLowContrast, "#root"))
        note("对比度", `${scheme === "dark" ? "深色" : "浅色"}，${text}`);
    }
    const heading = await page.evaluate(findHeadings);
    if (heading) note("标题", heading);
    for (const text of await findUnnamed(page)) note("名字", text);

    await reopen();
    for (; stops < STOPS; stops++) {
      await page.press("Tab");
      const { problems, done } = await page.evaluate(lookAtStop);
      for (const text of problems) note("Tab", text);
      if (done) break;
    }
    if (stops === STOPS) note("Tab", `按了 ${STOPS} 下还没走完一圈`);

    if (!quick) {
      await reopen();
      [pressed, total] = await pressButtons(page, {
        root: "#root",
        limit: LIMIT,
        menusIn: menus ? "body" : "main",
        reopen,
        note,
      });
    }
  } catch (error) {
    const { message } = error as Error;
    if (message.endsWith("还没做")) return undefined;
    note("报错", message);
    // 可能是页面正在重新加载，等它打开，下面才看得出来
    await page.settle();
  }
  for (const text of page.errors) note("报错", text);
  return { found, stops, pressed, total };
}

/** 查的时候有人保存了文件，页面会热更新，带出假的问题，这样的重来一遍 */
const isDoubtful = (result: Result) =>
  isBad(result) && page.logs.some((text) => /^\[vite\] (?!connect)/.test(text));

const everything = SCREEN_NAMES.map((name): Subject => ({ kind: "screen", name }));
// 深浅色每次都查，命令行里只有平台有用
const variants = looks.filter(({ scheme }) => scheme === looks[0]?.scheme);
const report = new Map<string, Result>();
let missing = 0;
for (const subject of subjects.length ? subjects : everything)
  for (const look of variants) {
    const start = Date.now();
    const name =
      subject.name + (variants.length > 1 && look.platform ? `（${NAMES[look.platform]}）` : "");
    let result = await check(subject, look);
    for (let tries = 0; tries < 2 && result && isDoubtful(result); tries++)
      result = await check(subject, look);
    if (!result) {
      missing++;
      if (subjects.length) console.log(`${name} 还没做`);
      continue;
    }
    report.set(name, result);
    const { found, stops, pressed, total } = result;
    const counts = [...found].filter(([, texts]) => texts.size);
    const summary = counts.map(([kind, texts]) => `${kind} ${texts.size}`).join("，") || "没有问题";
    const seconds = ((Date.now() - start) / 1000).toFixed(0);
    const all = pressed < total ? `，一共 ${total} 个，时间到了` : "";
    const buttons = quick ? "" : `，按了 ${pressed} 个按钮${all}`;
    const updated = isDoubtful(result) ? "，查的时候页面一直在热更新，不一定准" : "";
    console.log(`${name} ${summary}（Tab ${stops} 下一圈${buttons}，${seconds} 秒${updated}）`);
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
const rest = missing ? `，还没做的 ${missing} 屏` : "";
console.log(`\n查了 ${report.size} 屏，${failed.length} 屏有问题${names}${rest}`);
if (failed.length) process.exitCode = 1;
