type Platform = "mac" | "windows";

// 快捷键的写法、显示、匹配、录入都在这里，不引用别的文件，Node 能直接测。
// 写成 mod+shift+k：mod 在 macOS 是 ⌘，在 Windows 是 Ctrl。最后一段是键，mod++ 是放大。

/** 两边的键不一样时写成对象，例如重命名 { mac: "enter", windows: "f2" }。没写的那边没有快捷键 */
export type Shortcut = string | { mac?: string; windows?: string };

type Keys = { mod: boolean; ctrl: boolean; alt: boolean; shift: boolean; key: string };

/** KeyboardEvent 里用得到的几项 */
export type KeyPress = {
  key: string;
  code: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  getModifierState?: (key: string) => boolean;
};

/** 键名的另一种写法，存下来只用左边的 */
const ALIASES: Record<string, string> = {
  escape: "esc",
  return: "enter",
  arrowup: "up",
  arrowdown: "down",
  arrowleft: "left",
  arrowright: "right",
  del: "delete",
  " ": "space",
  spacebar: "space",
};

/** 两边都写名称的：macOS 上这几个的符号很多人不认识 */
const NAMED = {
  esc: "Esc",
  space: "空格",
  home: "Home",
  end: "End",
  pageup: "Page Up",
  pagedown: "Page Down",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
};
const MAC_KEYS: Record<string, string> = {
  enter: "⏎",
  backspace: "⌫",
  delete: "⌦",
  tab: "⇥",
  ...NAMED,
};
const WINDOWS_KEYS: Record<string, string> = {
  enter: "Enter",
  backspace: "Backspace",
  delete: "Delete",
  tab: "Tab",
  ...NAMED,
};

/** 键盘上的位置对应的字符。按着 ⌥ 或 ⇧ 时 event.key 会变成 ø、!，要按位置认 */
const CODES: Record<string, string> = {
  Minus: "-",
  Equal: "=",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  Semicolon: ";",
  Quote: "'",
  Backquote: "`",
  Comma: ",",
  Period: ".",
  Slash: "/",
  Space: "space",
};

function parse(text: string): Keys | null {
  const lower = text.trim().toLowerCase();
  if (!lower) return null;
  // mod++ 的最后一个加号是键
  const plus = lower.endsWith("++") || lower === "+";
  const parts = (plus ? lower.slice(0, -1) : lower).split("+").filter(Boolean);
  const last = plus ? "+" : parts.pop();
  if (!last) return null;
  return {
    mod: parts.includes("mod"),
    ctrl: parts.includes("ctrl"),
    alt: parts.includes("alt"),
    shift: parts.includes("shift"),
    key: ALIASES[last] ?? last,
  };
}

/** 这个平台上的写法；这个平台没有时是 undefined */
export const shortcutOn = (shortcut: Shortcut | undefined, platform: Platform) =>
  typeof shortcut === "object" ? shortcut[platform] : shortcut;

const read = (shortcut: Shortcut | undefined, platform: Platform) => {
  const own = shortcutOn(shortcut, platform);
  return own ? parse(own) : null;
};

const upper = (key: string) => (key.length === 1 ? key.toUpperCase() : key);
const fKey = (key: string) => (/^f\d{1,2}$/.test(key) ? key.toUpperCase() : undefined);

/** 要显示的键：macOS 按 ⌃⌥⇧⌘ 排，Windows 按 Ctrl、Alt、Shift 排 */
export function shortcutKeys(shortcut: Shortcut | undefined, platform: Platform): string[] {
  const keys = read(shortcut, platform);
  if (!keys) return [];
  const mac = platform === "mac";
  const names = mac ? MAC_KEYS : WINDOWS_KEYS;
  return [
    (keys.ctrl || (!mac && keys.mod)) && (mac ? "⌃" : "Ctrl"),
    keys.alt && (mac ? "⌥" : "Alt"),
    keys.shift && (mac ? "⇧" : "Shift"),
    mac && keys.mod && "⌘",
    names[keys.key] ?? fKey(keys.key) ?? upper(keys.key),
  ].filter((name) => name !== false);
}

/** 写成一段字：macOS 是 ⇧⌘K，Windows 是 Ctrl+Shift+K */
export const shortcutText = (shortcut: Shortcut | undefined, platform: Platform) =>
  shortcutKeys(shortcut, platform).join(platform === "mac" ? "" : "+");

const ARIA_KEYS: Record<string, string> = {
  enter: "Enter",
  esc: "Escape",
  backspace: "Backspace",
  delete: "Delete",
  tab: "Tab",
  space: "Space",
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown",
  "+": "Plus",
};

/** 写进 aria-keyshortcuts，读屏照着念 */
export function ariaShortcut(shortcut: Shortcut | undefined, platform: Platform) {
  const keys = read(shortcut, platform);
  if (!keys) return undefined;
  const mac = platform === "mac";
  return [
    (keys.ctrl || (!mac && keys.mod)) && "Control",
    keys.alt && "Alt",
    keys.shift && "Shift",
    mac && keys.mod && "Meta",
    ARIA_KEYS[keys.key] ?? fKey(keys.key) ?? upper(keys.key),
  ]
    .filter(Boolean)
    .join("+");
}

/** ASCII 里的符号，不含字母、数字和空格 */
const SYMBOL = /^[!-/:-@[-`{-~]$/;

/** 希伯来文、希腊文的 Q 和 W 打出来是符号，键帽上还印着拉丁字母，要的是那个字母 */
const PRINTED_LETTER: Record<string, string> = { KeyQ: "/;", KeyW: "'" };

/**
 * 按下的是哪个键。写着什么字母、符号就按那个，键盘布局不是美式的也对得上；
 * 打出来的不是 ASCII（换了输入法、按着 ⌥）时按位置认。数字一直按位置：法语键盘不按 ⇧ 时打出来的是 &、é
 */
function keyOf(event: KeyPress): string {
  // 数字小键盘和主键盘算同一个键
  const pad = /^Numpad(\d)$/.exec(event.code)?.[1];
  if (pad) return pad;
  const typed = event.key.toLowerCase();
  if (/^[a-z]$/.test(typed)) return typed;
  const digit = /^Digit(\d)$/.exec(event.code)?.[1];
  if (digit) return digit;
  const letter = /^Key([A-Z])$/.exec(event.code)?.[1];
  if (SYMBOL.test(typed) && !event.altKey && !PRINTED_LETTER[event.code]?.includes(typed)) {
    if (!event.shiftKey) return typed;
    // 按着 ⇧ 时符号已经变了，平常按位置认。只有字母的位置上打出符号，才知道布局不是美式的
    if (letter) return UNSHIFTED[typed] ?? typed;
  }
  if (letter) return letter.toLowerCase();
  // ⌥E 这类先打重音的键是 dead，认不出位置就当没按
  return CODES[event.code] ?? ALIASES[typed] ?? (typed === "dead" ? "" : typed);
}

/** 按着 ⇧ 才打得出来的符号，换成不按时的那个 */
const UNSHIFTED: Record<string, string> = {
  "+": "=",
  _: "-",
  "?": "/",
  ":": ";",
  "<": ",",
  ">": ".",
};

/** AltGr 在 Windows 上报成 Ctrl+Alt，是在打字，不是快捷键 */
const isAltGraph = (event: KeyPress, platform: Platform) =>
  platform === "windows" && (event.getModifierState?.("AltGraph") ?? false);

/** 这次按键是不是这个快捷键 */
export function matchesShortcut(
  event: KeyPress,
  shortcut: Shortcut | undefined,
  platform: Platform,
): boolean {
  const keys = read(shortcut, platform);
  if (!keys || isAltGraph(event, platform)) return false;
  const mac = platform === "mac";
  const ctrl = keys.ctrl || (!mac && keys.mod);
  if (event.ctrlKey !== ctrl || event.metaKey !== (mac && keys.mod)) return false;
  if (event.altKey !== keys.alt) return false;
  const typed = event.key.toLowerCase() === keys.key;
  if (!typed && keyOf(event) !== (UNSHIFTED[keys.key] ?? keys.key)) return false;
  // ? 和 + 自己就要按着 ⇧ 才打得出来，不用另写 shift。放大写成 mod++，⌘= 也算
  if (keys.key in UNSHIFTED && !keys.shift) return typed || event.shiftKey || keys.key === "+";
  return event.shiftKey === keys.shift;
}

/** 焦点在哪种控件里：能写字的、按字母会跳选项的选择框、滑块、按钮和链接 */
export type KeyHolder = "text" | "select" | "slider" | "button";

const EDIT_KEYS = ["left", "right", "up", "down", "home", "end", "backspace", "delete"];

/**
 * 焦点在这种控件里时，这个快捷键是不是该留给它。写字的地方留下打字和挪光标的键，全选、复制、撤销这些，
 * 还有按词、按行挪动和删除的，不然想删一行字，删掉的是选中的文件
 */
export function belongsTo(
  holder: KeyHolder,
  shortcut: Shortcut | undefined,
  platform: Platform,
): boolean {
  const keys = read(shortcut, platform);
  if (!keys) return false;
  const { mod, ctrl, alt, shift, key } = keys;
  // F2 这类打不出字，照样算快捷键
  const plain = !mod && !ctrl && !alt && !fKey(key);
  if (holder === "button") return plain && /^(enter|space)$/.test(key);
  if (holder === "slider")
    return plain && /^(left|right|up|down|home|end|page(up|down))$/.test(key);
  if (plain || holder === "select") return plain;
  // 按词、按行挪动和删除，macOS 用 ⌘ 和 ⌥，Windows 用 Ctrl。Alt+← 在 Windows 上是后退，不归输入框
  const edits = platform === "mac" ? !ctrl && mod !== alt : !alt;
  const letters = shift ? /^[vz]$/ : /^[acvxyz]$/;
  return edits && (EDIT_KEYS.includes(key) || (!alt && letters.test(key)));
}

const MODIFIERS = new Set(["meta", "control", "alt", "shift", "altgraph", "os", "capslock", "fn"]);

/** 录入快捷键时按着哪些键。只按了修饰键时 key 是空的 */
export function readKeys(event: KeyPress, platform: Platform) {
  const mac = platform === "mac";
  const typed = event.key.toLowerCase();
  return {
    mod: mac ? event.metaKey : event.ctrlKey,
    // Windows 上 Ctrl 就是 mod
    ctrl: mac && event.ctrlKey,
    alt: event.altKey,
    shift: event.shiftKey,
    key:
      MODIFIERS.has(typed) || typed === "process" || typed === "unidentified" ? "" : keyOf(event),
  };
}

/** 把录到的键写成存下来的样子，顺序固定，两个快捷键能直接比是不是一样 */
export const writeShortcut = (keys: Keys) =>
  [keys.mod && "mod", keys.ctrl && "ctrl", keys.alt && "alt", keys.shift && "shift", keys.key]
    .filter(Boolean)
    .join("+");

/** 按哪些键会触发它，写成同一种样子。mod++ 有两种按法：⌘= 和 ⇧⌘= */
function waysToPress(shortcut: Shortcut, platform: Platform): string[] {
  const keys = read(shortcut, platform);
  if (!keys) return [];
  if (platform === "windows") {
    keys.ctrl ||= keys.mod;
    keys.mod = false;
  }
  const key = UNSHIFTED[keys.key];
  if (!key) return [writeShortcut(keys)];
  const ways = [{ ...keys, key, shift: true }];
  if (keys.key === "+" && !keys.shift) ways.push({ ...keys, key });
  return ways.map(writeShortcut);
}

/** 有没有一种按法会同时触发两个，查冲突用 */
export function sameShortcut(a: Shortcut, b: Shortcut, platform: Platform): boolean {
  const ways = waysToPress(b, platform);
  return waysToPress(a, platform).some((way) => ways.includes(way));
}
