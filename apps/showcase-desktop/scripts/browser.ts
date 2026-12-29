import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { format } from "node:util";
import { launch } from "./chrome.ts";
import { isTypable, MODIFIERS, type Modifier, parseKeys, toKey } from "./keys.ts";

// 打开一个无界面 Chrome，用真的鼠标、键盘和输入法操作页面。自己写检查脚本时：
//   const page = await open("http://localhost:5200/component/dialog?platform=windows");
//   await page.click({ role: "button", name: "删除" });
//   console.log(await page.focused(), page.errors);
//   await page.close();
// 全机最多同时开 3 个，满了会排队。忘了 close()、中途报错、process.exit()、被信号掐掉，浏览器都会关掉。

export type Point = { x: number; y: number };
export type Rect = Point & { width: number; height: number };

/**
 * 操作谁：CSS 选择器、窗口里的坐标，或者读屏念的名称。有几个时取第一个看得见的。
 * 名称要写全；可以再写角色（button、menuitem、option…）、在哪一块里找、第几个（从 0 数）
 */
export type Target =
  string | Point | { name: string; role?: string; inside?: string; nth?: number };

export type OpenOptions = {
  /** 窗口大小，默认是设计稿主窗口的 1104 × 688 */
  width?: number;
  height?: number;
  /**
   * 屏幕是几倍的，默认 2，Windows 的 125% 写 1.25。开浏览器时就定下来，中途不能改：
   * 用调试命令改的只是把画好的放大，1.5 宽的描边会先按 1 倍取整成 1
   */
  scale?: number;
  /** 系统的深浅色，默认浅色。网址里写了 scheme 的听网址的 */
  scheme?: "light" | "dark";
};

type MouseButton = "left" | "right" | "middle" | "back" | "forward";
/** 按着哪个鼠标键，值是 MouseEvent.buttons 里的位 */
const BUTTONS: Record<MouseButton, number> = { left: 1, right: 2, middle: 4, back: 8, forward: 16 };

/** 元素出现、停稳、条件成立，最多等多久，单位毫秒 */
const PATIENCE = 5000;
/** 拖动时每一步隔多久，留给页面画一帧 */
const FRAME = 16;

declare global {
  interface Window {
    /** 把一个元素写成一行给人认。这两个每个页面打开时就装好，在页面里执行的函数都能用 */
    describeElement: (element: Element) => string;
    /** 这一页，和里面同源的 iframe，一层层往里找。刚放上来还没打开的，网址是 about:blank */
    listDocuments: (outer?: Document) => Document[];
  }
}

const describeElement = (element: Element) => {
  const parts = [...element.attributes]
    // 自动起的 id 每次都不一样，认不出是谁
    .filter(
      ({ name, value }) =>
        /^(id|role|name|aria-label|data-.+)$/.test(name) && !/^(base-ui-|_r_)/.test(value),
    )
    .filter(({ name }) => !name.startsWith("data-base-ui"))
    .map(({ name, value }) => (value ? `${name}="${value.slice(0, 40)}"` : name));
  // 整页的文字没有用
  const text = element === document.body ? "" : (element.textContent ?? "");
  const short = text.trim().replace(/\s+/g, " ").slice(0, 24);
  const classes = element.getAttribute("class");
  // 别的都没有时才靠类名认
  if (classes && !parts.length && !short) parts.push(`class="${classes.slice(0, 80)}"`);
  return `<${[element.localName, ...parts].join(" ")}>${short}`;
};

const listDocuments = (outer = document): Document[] => [
  outer,
  ...[...outer.querySelectorAll("iframe")].flatMap(({ contentDocument: inner }) =>
    inner ? window.listDocuments(inner) : [],
  ),
];

/** 在页面里执行：找第一个看得见的，都看不见就给第一个 */
const findFirst = (selector: string) => {
  const all = [...document.querySelectorAll(selector)];
  return all.find((element) => element.checkVisibility({ visibilityProperty: true })) ?? all[0];
};

/** 点哪里。点那里点不到时，problem 写原因 */
type Spot = Point & { problem?: string };

/** 在页面里执行：滚到看得见，返回它正中的坐标 */
const probe = (node: Node): Spot => {
  // 按名称找到的可能是一段文字
  const element = node instanceof Element ? node : node.parentElement;
  const nowhere = { x: 0, y: 0 };
  if (!element?.isConnected) return { ...nowhere, problem: "刚刚从页面上没了" };
  if (!element.checkVisibility({ visibilityProperty: true }))
    return { ...nowhere, problem: "看不见" };
  const look = (): Spot => {
    // 折成两行的链接，外框正中可能是空的，取最大的那一行
    const [box] = [...element.getClientRects()].sort(
      (a, b) => b.width * b.height - a.width * a.height,
    );
    if (!box?.width || !box.height) return { ...nowhere, problem: "大小是 0，看不见" };
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const place = `正中 (${Math.round(x)}, ${Math.round(y)})`;
    const top = document.elementFromPoint(x, y);
    if (!top) return { x, y, problem: `${place} 在窗口外面，滚不到` };
    if (element.contains(top)) return { x, y };
    const through = getComputedStyle(element).pointerEvents === "none";
    return {
      x,
      y,
      problem: `${place} 点不到，最上面的是 ${window.describeElement(top)}${through ? "；它自己写了 pointer-events: none" : ""}`,
    };
  };
  const spot = look();
  if (!spot.problem) return spot;
  // 页面可能写了平滑滚动，这里要马上到位
  element.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
  return look();
};

/**
 * 在页面里执行：真的点过一次以后，无界面的 Chrome 一直当窗口有焦点，调试命令收不回去。
 * 这时在页面里补上：document.hasFocus() 变掉，照 Chrome 的次序发 blur、focus
 */
const pretendFocus = (focused: boolean) => {
  if (document.hasFocus() === focused) return;
  if (focused) Reflect.deleteProperty(document, "hasFocus");
  else document.hasFocus = () => false;
  const { activeElement: element, body } = document;
  const events = focused
    ? [new FocusEvent("focus"), new FocusEvent("focusin", { bubbles: true })]
    : [new FocusEvent("blur"), new FocusEvent("focusout", { bubbles: true })];
  const notify = () => {
    if (element && element !== body) for (const event of events) element.dispatchEvent(event);
  };
  if (!focused) notify();
  window.dispatchEvent(new FocusEvent(focused ? "focus" : "blur"));
  if (focused) notify();
};

/** 在页面里执行：还没准备好时返回空，准备好了返回一段概要，前后两次一样就是停下来了 */
const summarize = () => {
  const parts = window.listDocuments().map((page) => {
    const { documentElement: html, body, fonts, images } = page;
    const isBlank = page !== document && page.URL === "about:blank";
    const isLoading = [...images].some((image) => !image.complete && image.loading !== "lazy");
    // 转圈这类没有尽头的不等
    const isMoving = page
      .getAnimations()
      .some(
        ({ playState, effect }) =>
          playState === "running" && effect?.getComputedTiming().iterations !== Infinity,
      );
    if (page.readyState !== "complete" || fonts.status !== "loaded") return "";
    if (isBlank || isLoading || isMoving) return "";
    const count = body.getElementsByTagName("*").length;
    return [count, html.scrollWidth, html.scrollHeight, body.innerText.length].join();
  });
  return parts.every(Boolean) ? parts.join(" ") : "";
};

/** 打开一个浏览器。不写 url 时是空白页 */
export async function open(
  url?: string,
  { width = 1104, height = 688, scale = 2, scheme = "light" }: OpenOptions = {},
) {
  const chrome = await launch(`--force-device-scale-factor=${scale}`);
  const { targetInfos } = await chrome.send("Target.getTargets");
  const { targetId } = targetInfos.find(({ type }: { type: string }) => type === "page");
  const { sessionId } = await chrome.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method: string, params?: object) => chrome.send(method, params, sessionId);

  /** 控制台报错、没接住的异常、加载失败的资源，从打开起一直记着。分段看时用 errors.splice(0) 取走 */
  const errors: string[] = [];
  /** 控制台里写过的每一句，报错也在里面。页面自己重新加载、打开选文件的窗口或新窗口，也记一句 */
  const logs: string[] = [];
  /** 选文件的窗口下一次打开时选哪些 */
  let files: string[] = [];
  const handlers: Record<string, (params: any) => void> = {
    "Runtime.consoleAPICalled": ({ type, args }) => {
      const values = args.map(({ value, preview, description, unserializableValue }: any) =>
        // 普通对象的 description 只有“Object”，看不出是什么
        preview?.type === "object" && description === "Object"
          ? Object.fromEntries(preview.properties.map((item: any) => [item.name, item.value]))
          : (value ?? description ?? unserializableValue),
      );
      // React 用 %o 带出错误，照着排会多一层引号和转义
      if (typeof values[0] === "string") values[0] = values[0].replaceAll("%o", "%s");
      const text = format(...values);
      logs.push(text);
      if (type === "error" || type === "assert") errors.push(`console.${type}：${text}`);
    },
    "Runtime.exceptionThrown": ({ exceptionDetails: { exception, text } }) =>
      errors.push(`没接住的异常：${exception?.description ?? text}`),
    "Log.entryAdded": ({ entry }) => {
      if (entry.level === "error") errors.push(`${entry.text} ${entry.url ?? ""}`.trim());
    },
    // goto 会等着这件事，没有人等就是页面自己重新加载的
    "Page.loadEventFired": () => {
      if (!once.has("Page.loadEventFired")) logs.push("页面重新加载了");
    },
    // 有没保存的内容时离开会问，一律同意，不然后面的命令都卡住
    "Page.javascriptDialogOpening": () =>
      void send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {}),
    "Page.fileChooserOpened": ({ backendNodeId }) => {
      logs.push("打开了选文件的窗口");
      if (files.length) void send("DOM.setFileInputFiles", { files, backendNodeId });
      files = [];
    },
    "Page.windowOpen": ({ url: address }) => logs.push(`打开了新窗口 ${address}`),
  };
  const once = new Map<string, () => void>();
  chrome.onEvent(({ method, params, sessionId: from }) => {
    if (from !== sessionId) return;
    handlers[method]?.(params);
    once.get(method)?.();
  });
  for (const domain of ["Page", "Runtime", "Log"]) await send(`${domain}.enable`);

  /** 等一件事发生，太久没等到返回 false */
  const nextEvent = (method: string, timeout = 30_000) =>
    new Promise<boolean>((done) => {
      const finish = (came: boolean) => {
        clearTimeout(timer);
        once.delete(method);
        done(came);
      };
      const timer = setTimeout(() => finish(false), timeout);
      once.set(method, () => finish(true));
    });

  // ---------- 页面 ----------

  /** 现在按哪个平台的键盘来，跟着页面 */
  let mac = true;

  const size = { width, height };
  /** 改窗口大小，没写的不变 */
  async function resize({ width = size.width, height = size.height }: Partial<typeof size>) {
    Object.assign(size, { width, height });
    // 倍数写 0 是不改，听启动参数的
    const metrics = { ...size, deviceScaleFactor: 0, mobile: false };
    await send("Emulation.setDeviceMetricsOverride", metrics);
  }

  const features: Record<string, string> = {};
  /** 改系统的偏好，例如 { "forced-colors": "active", "prefers-reduced-motion": "reduce" } */
  async function media(change: Record<string, string>) {
    Object.assign(features, change);
    await send("Emulation.setEmulatedMedia", {
      features: Object.entries(features).map(([name, value]) => ({ name, value })),
    });
  }

  let windowActive = true;
  /**
   * 窗口有没有焦点。切成 false 就像点了别的应用：焦点所在的元素和 window 收到 blur，
   * document.hasFocus() 变成 false。再点页面会先切回来
   */
  async function setWindowActive(active: boolean) {
    windowActive = active;
    await send("Emulation.setFocusEmulationEnabled", { enabled: active });
    await evaluate(pretendFocus, active);
  }

  /**
   * 在页面里执行一个函数，返回它的结果。函数要自己够用，外面的变量用后面的参数传进去；
   * 参数和结果都是能写成 JSON 的，取不回页面里的元素
   */
  async function evaluate<Args extends unknown[], Result>(
    code: string | ((...args: Args) => Result),
    ...args: Args
  ): Promise<Awaited<Result>> {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression:
        typeof code === "string"
          ? code
          : `(${code})(${args.map((arg) => String(JSON.stringify(arg))).join()})`,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (exceptionDetails)
      throw new Error(
        `页面里报错：${exceptionDetails.exception?.description ?? exceptionDetails.text}`,
      );
    return result.value;
  }

  /** 对找到的元素执行一个函数 */
  async function callOn<Args extends unknown[], Result>(
    objectId: string,
    code: (node: any, ...args: Args) => Result,
    ...args: Args
  ): Promise<Awaited<Result>> {
    const { result, exceptionDetails } = await send("Runtime.callFunctionOn", {
      functionDeclaration: code.toString(),
      objectId,
      arguments: [{ objectId }, ...args.map((value) => ({ value }))],
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails)
      throw new Error(
        `页面里报错：${exceptionDetails.exception?.description ?? exceptionDetails.text}`,
      );
    return result.value;
  }

  /**
   * 一遍遍地试，直到 attempt 返回东西。换页面时正在执行的会断掉，也接着试。
   * 等到 timeout 还没有就报错，explain 写还差什么
   */
  async function retry<Result>(
    attempt: () => Promise<Result | undefined>,
    explain: () => string,
    timeout: number,
  ): Promise<Result> {
    for (const deadline = Date.now() + timeout; ; await sleep(30)) {
      try {
        const result = await attempt();
        if (result !== undefined) return result;
      } catch (error) {
        const { message } = error as Error;
        if (!/context|Could not find|Cannot find|No node/.test(message)) throw error;
      }
      if (Date.now() > deadline) throw new Error(explain());
    }
  }

  /** 等条件成立：写选择器是等到看得见，写函数是等到它返回真的值。参数跟在 timeout 后面 */
  async function waitFor<Args extends unknown[], Result>(
    condition: string | ((...args: Args) => Result),
    timeout = PATIENCE,
    ...args: Args
  ): Promise<void> {
    const code =
      typeof condition === "string"
        ? `!!((${findFirst})(${JSON.stringify(condition)}))?.checkVisibility({ visibilityProperty: true })`
        : `Promise.resolve((${condition})(${args.map((arg) => String(JSON.stringify(arg))).join()})).then(Boolean)`;
    await retry(
      async () => (await evaluate(code)) || undefined,
      () => `等了 ${timeout / 1000} 秒还没等到 ${String(condition).replace(/\s+/g, " ")}`,
      timeout,
    );
  }

  /**
   * 等页面停下来：字体和图片到了，动画放完，连着几次看都没变，里面的框也一样。
   * 一直在变的，等到 timeout 就算了
   */
  async function settle(timeout = PATIENCE) {
    let last = "";
    let same = 0;
    for (const deadline = Date.now() + timeout; Date.now() < deadline; await sleep(50)) {
      const now = await evaluate(summarize).catch(() => "");
      same = now && now === last ? same + 1 : 0;
      last = now;
      if (same === 2) return;
    }
  }

  /** 打开一个网址，等它停下来 */
  async function goto(address: string) {
    const loaded = nextEvent("Page.loadEventFired");
    const { errorText, loaderId } = await send("Page.navigate", { url: address });
    // 打不开的、只换了 # 后面的，都不会加载，不用等
    if (errorText || !loaderId) once.get("Page.loadEventFired")?.();
    if (errorText) throw new Error(`打不开 ${address}，服务开着吗？（${errorText}）`);
    if (!(await loaded)) throw new Error(`${address} 等了 30 秒还没加载完`);
    await settle();
    // 有的屏只画了 Windows，网址里不写。展示应用把平台标在 html 上，没标的才看网址
    const platform = await evaluate(() => document.documentElement.dataset["platform"]);
    mac = (platform ?? new URL(address).searchParams.get("platform")) !== "windows";
  }

  // ---------- 找东西 ----------

  async function find(target: Exclude<Target, Point>): Promise<string | undefined> {
    if (typeof target === "string") {
      const { result, exceptionDetails } = await send("Runtime.evaluate", {
        expression: `(${findFirst})(${JSON.stringify(target)})`,
      });
      if (exceptionDetails) throw new Error(`选择器写错了：${target}`);
      return result.objectId;
    }
    const { name, role, inside = "html", nth = 0 } = target;
    const { nodes } = await send("Accessibility.queryAXTree", {
      objectId: await find(inside),
      accessibleName: name,
      role,
    });
    const node = nodes.filter((found: { ignored: boolean }) => !found.ignored)[nth];
    if (!node) return undefined;
    const { object } = await send("DOM.resolveNode", { backendNodeId: node.backendDOMNodeId });
    return object.objectId;
  }

  const nameOf = (target: Exclude<Target, Point>) =>
    typeof target === "string" ? target : `${target.role ?? ""}「${target.name}」`;

  /** 等它出现、停稳、点得到，返回正中的坐标 */
  function aim(target: Target): Promise<Point> {
    if (typeof target === "object" && "x" in target) return Promise.resolve(target);
    const missing =
      typeof target === "string"
        ? "页面上没有"
        : "没找到，名称要写全，被对话框盖住的、藏起来的不算";
    let problem = missing;
    let last = "";
    return retry(
      async () => {
        const objectId = await find(target);
        const spot: Spot = objectId
          ? await callOn(objectId, probe)
          : { x: 0, y: 0, problem: missing };
        problem = spot.problem ?? "一直在动";
        const now = JSON.stringify(spot);
        const isStill = now === last;
        last = now;
        return isStill && !spot.problem ? spot : undefined;
      },
      () => `${nameOf(target)} ${problem}`,
      PATIENCE,
    );
  }

  /** 在窗口里的位置和大小，不滚动，也不管有没有被挡住 */
  async function rect(target: Exclude<Target, Point>): Promise<Rect> {
    const objectId = await retry(
      () => find(target),
      () => `${nameOf(target)} 页面上没有`,
      PATIENCE,
    );
    return callOn(objectId, (node: Element) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    });
  }

  /** 键盘焦点在哪个元素上。没有停在任何东西上时 tag 是 body */
  async function focused() {
    const { result } = await send("Runtime.evaluate", {
      expression: "document.activeElement ?? document.body",
    });
    const info = await callOn(result.objectId, (element: HTMLElement) => ({
      tag: element.localName,
      data: { ...element.dataset },
      /** 有没有画出焦点描边 */
      focusVisible: element.matches(":focus-visible"),
    }));
    const { nodes } = await send("Accessibility.getPartialAXTree", {
      objectId: result.objectId,
      fetchRelatives: false,
    });
    const [node] = nodes;
    return {
      ...info,
      role: String(node?.role?.value ?? ""),
      name: String(node?.name?.value ?? ""),
    };
  }

  // ---------- 键盘 ----------

  const held = new Set<Modifier>();
  const mask = () => [...held].reduce((sum, key) => sum | MODIFIERS[key], 0);
  const isModifier = (name: string): name is Modifier => name in MODIFIERS;

  /** 按下不松开。repeat 是一直按着时系统自动重复的那几下 */
  async function keyDown(name: string, { repeat = false }: { repeat?: boolean } = {}) {
    if (isModifier(name)) held.add(name);
    const key = toKey(name, held, mac);
    await send("Input.dispatchKeyEvent", {
      type: key.text ? "keyDown" : "rawKeyDown",
      modifiers: mask(),
      autoRepeat: repeat,
      ...key,
    });
  }

  async function keyUp(name: string) {
    const { text: _, commands: __, ...key } = toKey(name, held, mac);
    if (isModifier(name)) held.delete(name);
    await send("Input.dispatchKeyEvent", { type: "keyUp", modifiers: mask(), ...key });
  }

  /** 按着修饰键做一件事，做完松开 */
  async function withHeld(combo: string | undefined, run: () => Promise<void>) {
    if (!combo) return run();
    const { modifiers, name } = parseKeys(combo, mac);
    const keys = [...modifiers, name];
    for (const key of keys) await keyDown(key);
    await run();
    for (const key of keys.reverse()) await keyUp(key);
  }

  /**
   * 按键，几个就按顺序按：press("Tab", "Shift+Tab", "Meta+a", "Enter")。写法见 keys.ts 的 parseKeys。
   * 修饰键也会真的按下和松开，和真的键盘一样
   */
  async function press(...combos: string[]) {
    for (const combo of combos) {
      const { modifiers, name } = parseKeys(combo, mac);
      const pressed = modifiers.filter((key) => !held.has(key));
      for (const key of pressed) await keyDown(key);
      await keyDown(name);
      // macOS 上按着 ⌘ 时，别的键松开不会通知页面
      if (!(mac && held.has("Meta")) || isModifier(name)) await keyUp(name);
      for (const key of pressed.reverse()) await keyUp(key);
    }
  }

  /** 打字。键盘上有的一个键一个键地按，中文这类直接出现，要试拼音的过程用 composition */
  async function type(text: string) {
    for (const letter of text) {
      if (letter === "\n") await press("Enter");
      else if (isTypable(letter)) await press(letter === " " ? "Space" : letter);
      else await send("Input.insertText", { text: letter });
    }
  }

  /** 输入法正在用的按键：键码都是 229 */
  const keyToIme = (name: string) =>
    send("Input.dispatchKeyEvent", {
      ...toKey(name === "Space" ? " " : name, held, mac),
      type: "rawKeyDown",
      text: undefined,
      windowsVirtualKeyCode: 229,
    });

  /**
   * 用拼音输入法打字，组字时的事件和真的一样。
   * composition("nihao") 停在还没选的样子；
   * composition("nihao", { commit: "你好" }) 按空格选字；
   * composition("nihao", { commit: "nihao", by: "Enter" }) 按回车，原样留下字母；
   * composition("nihao", { by: "Escape" }) 不要了
   */
  async function composition(
    pinyin: string,
    {
      commit,
      by = commit === undefined ? undefined : "Space",
    }: { commit?: string; by?: "Space" | "Enter" | "Escape" } = {},
  ) {
    const compose = (text: string) =>
      send("Input.imeSetComposition", {
        text,
        selectionStart: text.length,
        selectionEnd: text.length,
      });
    for (const [index, letter] of [...pinyin].entries()) {
      await keyToIme(letter);
      await compose(pinyin.slice(0, index + 1));
      await keyUp(letter);
    }
    if (!by) return;
    await keyToIme(by);
    if (by === "Escape") await compose("");
    else await send("Input.insertText", { text: commit ?? pinyin });
    await keyUp(by === "Space" ? " " : by);
  }

  // ---------- 鼠标 ----------

  let at: Point = { x: 0, y: 0 };
  let buttons = 0;
  const mouseEvent = (type: string, params: object = {}) =>
    send("Input.dispatchMouseEvent", { type, ...at, buttons, modifiers: mask(), ...params });

  const mouse = {
    /** 移到一个点。steps 大于 1 时一步步地移，拖动和经过别的东西时用 */
    async move(to: Point, { steps = 1 }: { steps?: number } = {}) {
      const from = at;
      for (let step = 1; step <= steps; step++) {
        const part = step / steps;
        at = { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
        await mouseEvent("mouseMoved", { button: buttons & 1 ? "left" : "none" });
        if (steps > 1) await sleep(FRAME);
      }
    },
    async down(button: MouseButton = "left", clickCount = 1) {
      if (!windowActive) await setWindowActive(true);
      buttons |= BUTTONS[button];
      await mouseEvent("mousePressed", { button, clickCount });
    },
    async up(button: MouseButton = "left", clickCount = 1) {
      buttons &= ~BUTTONS[button];
      await mouseEvent("mouseReleased", { button, clickCount });
    },
  };

  type ClickOptions = {
    button?: MouseButton;
    /** 点的时候按着哪些修饰键，例如 "Meta"、"Shift" */
    holding?: string;
  };

  /** 等它点得到，移过去点一下。滚到看得见，点正中；被别的东西挡住时报错，写明是谁 */
  async function click(target: Target, { button = "left", holding }: ClickOptions = {}, times = 1) {
    const spot = await aim(target);
    await withHeld(holding, async () => {
      await mouse.move(spot);
      for (let count = 1; count <= times; count++) {
        await mouse.down(button, count);
        await mouse.up(button, count);
      }
    });
  }
  const doubleClick = (target: Target, options?: ClickOptions) => click(target, options, 2);
  const rightClick = (target: Target, options?: ClickOptions) =>
    click(target, { ...options, button: "right" });

  /** 移过去停住 */
  const hover = async (target: Target, options?: { steps?: number }) =>
    mouse.move(await aim(target), options);

  /**
   * 按住 from 拖到 to 再松手，to 也可以写挪多远：{ dx: 60 }。HTML 自带的拖放也能用。
   * during 在松手前执行，例如截图，或者按 Esc 取消
   */
  async function drag(
    from: Target,
    to: Target | { dx?: number; dy?: number },
    {
      steps = 10,
      holding,
      during,
    }: { steps?: number; holding?: string; during?: () => Promise<unknown> } = {},
  ) {
    const start = await aim(from);
    let end: Point;
    if (typeof to === "object" && ("dx" in to || "dy" in to))
      end = { x: start.x + (to.dx ?? 0), y: start.y + (to.dy ?? 0) };
    else if (typeof to === "object" && "x" in to) end = to;
    else {
      const { x, y, width, height } = await rect(to as Exclude<Target, Point>);
      end = { x: x + width / 2, y: y + height / 2 };
    }
    await withHeld(holding, async () => {
      await mouse.move(start);
      await mouse.down();
      await mouse.move(end, { steps });
      await during?.();
      await mouse.up();
    });
  }

  /** 在它上面滚滚轮。按着 Control 滚就是触控板捏合 */
  async function wheel(
    target: Target,
    { x = 0, y = 0, holding }: { x?: number; y?: number; holding?: string },
  ) {
    await mouse.move(await aim(target));
    await withHeld(holding, async () => {
      await mouseEvent("mouseWheel", { deltaX: x, deltaY: y });
    });
  }

  // ---------- 文件、截图 ----------

  /** 选文件的窗口下一次打开时，选这些文件。先写这句，再点打开它的按钮。不写就是打开后没选 */
  function chooseFiles(...paths: string[]) {
    files = paths.map((path) => resolve(path));
  }

  /** 从系统里拖文件进来，在它上面松手。during 在松手前执行，例如截放置区亮起来的样子 */
  async function dropFiles(
    target: Target,
    paths: string[],
    { during }: { during?: () => Promise<unknown> } = {},
  ) {
    const spot = await aim(target);
    const data = { items: [], files: paths.map((path) => resolve(path)), dragOperationsMask: 1 };
    const event = (type: string) => send("Input.dispatchDragEvent", { type, ...spot, data });
    await event("dragEnter");
    await event("dragOver");
    await during?.();
    await event("drop");
  }

  /** 截图，返回 PNG。clip 写选择器就只截那一块，写了 path 就存成文件 */
  async function screenshot({ path, clip }: { path?: string; clip?: string | Rect } = {}) {
    const box = typeof clip === "string" ? await rect(clip) : clip;
    const { data } = await send("Page.captureScreenshot", {
      format: "png",
      ...(box && { clip: { ...box, scale: 1 } }),
    });
    const image = Buffer.from(data, "base64");
    if (path) {
      mkdirSync(dirname(resolve(path)), { recursive: true });
      writeFileSync(path, image);
    }
    return image;
  }

  // ---------- 准备好 ----------

  const helper = `window.describeElement = ${describeElement}; window.listDocuments = ${listDocuments};`;
  await send("Page.addScriptToEvaluateOnNewDocument", { source: helper });
  await evaluate(`${helper} void 0`);
  await send("Page.setInterceptFileChooserDialog", { enabled: true });
  await setWindowActive(true);
  await media({ "prefers-color-scheme": scheme });
  await resize(size);
  if (url) await goto(url);

  return {
    goto,
    settle,
    resize,
    media,
    setWindowActive,
    evaluate,
    waitFor,
    rect,
    focused,
    click,
    doubleClick,
    rightClick,
    hover,
    drag,
    wheel,
    mouse,
    press,
    type,
    composition,
    /** 按着不放和松开，例如按着空格拖画布、按住回车不放。一次按一个键，写 keys.ts 里的键名 */
    keyboard: { down: keyDown, up: keyUp },
    chooseFiles,
    dropFiles,
    screenshot,
    errors,
    logs,
    /** 上面没有的，直接发调试命令 */
    send,
    close: chrome.close,
  };
}

export type Page = Awaited<ReturnType<typeof open>>;
