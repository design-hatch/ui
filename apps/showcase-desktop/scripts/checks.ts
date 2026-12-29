import type { Page, Point } from "./browser.ts";

// check-demos.ts 和 check-screens.ts 共用的：没有名字的控件、对比度不够的文字、逐个按按钮。

/** 要有名字的角色。前面是标准的，后面几个是 Chrome 给原生控件起的 */
const CONTROLS = new Set([
  ...["button", "link", "textbox", "searchbox", "combobox", "listbox", "checkbox", "radio"],
  ...["switch", "slider", "spinbutton", "menuitem", "menuitemcheckbox", "menuitemradio", "tab"],
  ...["option", "treeitem", "DisclosureTriangle", "ColorWell", "Date", "DateTime", "InputTime"],
]);

/** 能用的按钮，按在页面里的顺序 */
const listButtons = (root: string) =>
  [...document.querySelectorAll(`${root} :is(button, [role=button])`)].filter(
    (button) =>
      button.checkVisibility({ visibilityProperty: true }) &&
      !button.matches(":disabled, [aria-disabled=true]") &&
      !button.closest("[inert]"),
  );

/** 里面用方向键走，所以大多数是 tabindex="-1" */
const COMPOSITE =
  "[role=toolbar], [role=tablist], [role=radiogroup], [role=grid], [role=tree], [role=listbox], [role=menubar], [role=menu]";

/**
 * 在页面里执行：先按哪个后按哪个。同一块里长得一样的轮着来，
 * 日历的几十天、侧边栏的几十行按不完时，漏掉的都是重复的
 */
const sortButtons = (buttons: Element[], root: string) => {
  const rows = [...(document.querySelector(root)?.children ?? [])];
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

/** 在页面里执行：root 这一块和弹出来的里面，对比度不够的文字，颜色一样的只列一处 */
export const findLowContrast = (root: string) => {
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

  const roots = document.querySelectorAll(`${root}, body > :not(#root)`);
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

/** 读屏树里没有名字的控件 */
export async function findUnnamed(page: Page): Promise<string[]> {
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

/** 按了也不会变的：已经选中的那一个 */
const CHOSEN =
  "[aria-pressed=true], [aria-selected=true], [aria-checked=true], [aria-current]:not([aria-current=false])";

/** 在页面里执行：开着的菜单里能用的每一项叫什么、在哪里 */
const listMenuItems = (chosen: string) =>
  [...document.querySelectorAll("[role=menu] [role^=menuitem]")]
    .filter((item) => item.checkVisibility() && !item.matches(`[aria-disabled=true], ${chosen}`))
    .map((item) => {
      const { x, y, width, height } = item.getBoundingClientRect();
      const name = item.textContent?.trim().replace(/\s+/g, " ") ?? "";
      return { name, spot: { x: x + width / 2, y: y + height / 2 } };
    });

export type Pressing = {
  /** 在哪一块里找按钮 */
  root: string;
  /** 最多按多久，单位毫秒 */
  limit: number;
  /** 这些里面的按钮弹出菜单时，菜单里也逐项点一遍 */
  menusIn?: string;
  /** 重新打开，回到没按过的样子 */
  reopen: () => Promise<unknown>;
  note: (kind: "名字" | "焦点" | "没反应", text: string) => void;
};

/** 逐个按按钮，记下掉了焦点的、按了什么都没变的。返回按了几个、一共几个 */
export async function pressButtons(
  page: Page,
  { root, limit, menusIn, reopen, note }: Pressing,
): Promise<[number, number]> {
  const { evaluate, settle, press, logs } = page;
  const buttons = `(${listButtons})(${JSON.stringify(root)})`;
  /** 焦点在 body 上，等一秒也没有回来 */
  const isLost = () =>
    page
      .waitFor(() => document.activeElement && document.activeElement !== document.body, 1000)
      .then(
        () => false,
        () => true,
      );
  const busy = () => evaluate(() => document.querySelectorAll("[aria-busy=true]").length);

  type Target = { which: string; key: string; chosen: boolean; menu: boolean; spot?: Point };
  /** 键盘走不到的用鼠标点，例如数字框的加减、输入框里的清除。要鼠标移上去才出现的，聚焦不上就跳过 */
  async function pressOne(index: number): Promise<Target | undefined> {
    const busyBefore = await busy();
    const target: Target | undefined = await evaluate(`(() => {
      const button = ${buttons}[${index}];
      button?.focus({ focusVisible: true });
      if (!button || document.activeElement !== button) return undefined;
      const found = {
        which: window.describeElement(button),
        // 复选、开关和单选只认空格
        key: button.matches("[role=checkbox], [role=switch], [role=radio]") ? "Space" : "Enter",
        chosen: button.matches(${JSON.stringify(CHOSEN)}),
        menu: ${menusIn ? `!!button.closest(${JSON.stringify(menusIn)})` : false},
      };
      if (button.tabIndex >= 0 || button.closest("${COMPOSITE}")) return found;
      const { x, y, width, height } = button.getBoundingClientRect();
      return { ...found, spot: { x: x + width / 2, y: y + height / 2 } };
    })()`);
    if (!target) return undefined;
    if (target.spot) await page.click(target.spot);
    else await press(target.key);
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
    return target;
  }

  /** 开着的菜单里逐项点。点完页面变了就重新打开，再把菜单弹出来点下一项 */
  async function pressMenu(index: number, which: string, before: string) {
    const { length } = await evaluate(listMenuItems, CHOSEN);
    for (let place = 0; place < length; place++) {
      if (place > 0) await pressOne(index);
      const item = (await evaluate(listMenuItems, CHOSEN))[place];
      if (!item) return;
      const opened = logs.length;
      await page.click(item.spot);
      await settle(3000);
      if ((await evaluate(snapshot)) !== before) await reopen();
      else if (!logs.slice(opened).some(isOutside))
        note("没反应", `菜单里的“${item.name}”，${which}`);
    }
  }

  const order: number[] = await evaluate(`(${sortButtons})(${buttons}, ${JSON.stringify(root)})`);
  /** 一打开就在的，前面已经记过了 */
  const unnamed = new Set(await findUnnamed(page));
  const start = Date.now();
  for (const [count, index] of order.entries()) {
    if (Date.now() - start > limit) return [count, order.length];
    const before = await evaluate(snapshot);
    const opened = logs.length;
    const target = await pressOne(index);
    if (!target) continue;
    const { which, key, chosen, menu, spot } = target;
    // 去了还没做的一屏，那里什么都没有
    if (await evaluate(() => /”还没做$/.test(document.body.innerText.trim()))) {
      await reopen();
      continue;
    }
    const lost = await isLost();
    if (lost) note("焦点", `${spot ? "点了" : `按 ${key} `}以后掉到 body：${which}`);
    if ((await evaluate(snapshot)) === before) {
      if (!chosen && !logs.slice(opened).some(isOutside)) note("没反应", which);
      continue;
    }
    // 弹出来的里面也要有名字，关掉以后焦点要回来
    for (const text of await findUnnamed(page)) {
      if (!unnamed.has(text)) note("名字", `${text}（按了 ${which} 以后）`);
      unnamed.add(text);
    }
    if (menu && (await evaluate(() => !!document.querySelector("[role=menu]")))) {
      await pressMenu(index, which, before);
      continue;
    }
    if (!lost) {
      await press("Escape");
      await settle(3000);
      if (await isLost()) note("焦点", `按了以后再按 Esc，掉到 body：${which}`);
    }
    // 弹出来又关掉的，和按之前一样，不用重新打开
    if ((await evaluate(snapshot)) !== before) await reopen();
  }
  return [order.length, order.length];
}

/** 打开的东西在页面外面，页面自己不变 */
const isOutside = (log: string) => /^打开了(选文件的窗口|新窗口)/.test(log);
