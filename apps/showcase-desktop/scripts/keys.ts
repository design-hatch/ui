// 把 Shift+Tab、Meta+a 这样的写法换成 Chrome 调试协议要的按键，按美式键盘排。给 browser.ts 用。

/** 修饰键，值是调试协议里的位 */
export const MODIFIERS = { Alt: 1, Control: 2, Meta: 4, Shift: 8 } as const;
export type Modifier = keyof typeof MODIFIERS;

export type Key = {
  key: string;
  code: string;
  windowsVirtualKeyCode: number;
  /** 打出来的字，不写就只是按了一下 */
  text?: string;
  /** 全选、复制这类在 macOS 上由系统转成命令。调试协议发的按键不经过系统，要自己带上 */
  commands?: string[];
  /** 1 是左边那个，只有修饰键写 */
  location?: number;
};

/** 不打字的键和键码 */
const NAMED: Readonly<Record<string, number>> = {
  Enter: 13,
  Tab: 9,
  Escape: 27,
  Backspace: 8,
  Delete: 46,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  Home: 36,
  End: 35,
  PageUp: 33,
  PageDown: 34,
  CapsLock: 20,
  Shift: 16,
  Control: 17,
  Alt: 18,
  Meta: 91,
  ...Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`F${index + 1}`, 112 + index])),
};

/** 会打字的键：不按和按着 Shift 时的字、位置、键码 */
type Cap = { plain: string; shifted: string; code: string; vk: number };
const CAPS: Cap[] = [
  { plain: "-", shifted: "_", code: "Minus", vk: 189 },
  { plain: "=", shifted: "+", code: "Equal", vk: 187 },
  { plain: "[", shifted: "{", code: "BracketLeft", vk: 219 },
  { plain: "]", shifted: "}", code: "BracketRight", vk: 221 },
  { plain: "\\", shifted: "|", code: "Backslash", vk: 220 },
  { plain: ";", shifted: ":", code: "Semicolon", vk: 186 },
  { plain: "'", shifted: '"', code: "Quote", vk: 222 },
  { plain: "`", shifted: "~", code: "Backquote", vk: 192 },
  { plain: ",", shifted: "<", code: "Comma", vk: 188 },
  { plain: ".", shifted: ">", code: "Period", vk: 190 },
  { plain: "/", shifted: "?", code: "Slash", vk: 191 },
  { plain: " ", shifted: " ", code: "Space", vk: 32 },
  ...[...")!@#$%^&*("].map((shifted, digit) => ({
    plain: `${digit}`,
    shifted,
    code: `Digit${digit}`,
    vk: 48 + digit,
  })),
  ...[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((shifted) => ({
    plain: shifted.toLowerCase(),
    shifted,
    code: `Key${shifted}`,
    vk: shifted.charCodeAt(0),
  })),
];

const capOf = (text: string) =>
  CAPS.find(({ plain, shifted }) => plain === text || shifted === text);

/** 这个字在键盘上打得出来，不用输入法 */
export const isTypable = (text: string) => capOf(text) !== undefined;

/**
 * 拆开 Meta+Shift+p，name 是不按 Shift 时的字，或者 Enter 这样的键名。
 * Mod 在 macOS 是 Meta，在 Windows 是 Control；空格写 Space，加号写 +，例如 Meta++
 */
export function parseKeys(combo: string, mac: boolean): { modifiers: Modifier[]; name: string } {
  const plus = combo === "+" || combo.endsWith("++");
  const parts = (plus ? combo.slice(0, -1) : combo).split("+").filter(Boolean);
  const last = plus ? "+" : (parts.pop() ?? "");
  const modifiers = new Set(
    parts.map((part) => {
      const name = part === "Mod" ? (mac ? "Meta" : "Control") : part;
      if (name in MODIFIERS) return name as Modifier;
      throw new Error(`“${combo}”里的 ${part} 不是修饰键，只有 Meta、Control、Alt、Shift、Mod`);
    }),
  );
  if (last in NAMED) return { modifiers: [...modifiers], name: last };
  const cap = capOf(last === "Space" ? " " : last);
  if (!cap) throw new Error(`没有“${last}”这个键，要打的字用 type()`);
  // 符号和单独一个大写字母，要按着 Shift 才打得出来。Meta+K 只当作 Meta+k
  const letter = /[a-z]/.test(cap.plain);
  if (last !== cap.plain && last !== "Space" && (!letter || parts.length === 0))
    modifiers.add("Shift");
  return { modifiers: [...modifiers], name: cap.plain };
}

// macOS 上按着 Option，event.key 会变成下面对应的字；没列的 e、i、n、u、` 是先打重音，变成 Dead。
// 只比 event.key 的快捷键在真的键盘上认不出来，照着发才试得出
const WITH_OPTION = "abcdfghjklmopqrstvwxyz1234567890-=[]\\;',./ ";
const OPTION_TEXT = "å∫ç∂ƒ©˙∆˚¬µøπœ®ß†√∑≈¥Ω¡™£¢∞§¶•ªº–≠“‘«…æ≤≥÷\u00a0";
const optionText = (plain: string) => OPTION_TEXT[WITH_OPTION.indexOf(plain)] ?? "Dead";

/** 按着 ⌘ 时的编辑命令 */
const COMMANDS: Readonly<Record<string, string>> = {
  a: "selectAll",
  c: "copy",
  x: "cut",
  v: "paste",
  z: "undo",
  Backspace: "deleteToBeginningOfLine",
};
/** 按着 ⌘ 移动光标，再按着 Shift 就是选中 */
const MOVES: Readonly<Record<string, string>> = {
  ArrowLeft: "moveToLeftEndOfLine",
  ArrowRight: "moveToRightEndOfLine",
  ArrowUp: "moveToBeginningOfDocument",
  ArrowDown: "moveToEndOfDocument",
};

function commandOf(name: string, shift: boolean): string | undefined {
  if (MOVES[name]) return shift ? `${MOVES[name]}AndModifySelection` : MOVES[name];
  if (shift) return name === "z" ? "redo" : undefined;
  return COMMANDS[name];
}

/** 按着 held 里的修饰键时按下 name，发出来是什么样。mac 决定按着 Option、⌘ 时的差别 */
export function toKey(name: string, held: ReadonlySet<Modifier>, mac: boolean): Key {
  const shift = held.has("Shift");
  const command = mac && held.has("Meta") ? commandOf(name, shift) : undefined;
  const commands = command ? { commands: [command] } : {};
  // 按着 ⌘、Ctrl 是快捷键，不打字
  const shortcut = held.has("Meta") || held.has("Control");
  const vk = NAMED[name];
  if (vk !== undefined)
    return {
      key: name,
      code: name in MODIFIERS ? `${name}Left` : name,
      windowsVirtualKeyCode: vk,
      ...(name in MODIFIERS && { location: 1 }),
      ...(name === "Enter" && !shortcut && { text: "\r" }),
      ...commands,
    };
  const cap = capOf(name);
  if (!cap) throw new Error(`没有“${name}”这个键`);
  const option = mac && held.has("Alt");
  const key = option ? optionText(cap.plain) : shift ? cap.shifted : cap.plain;
  // Windows 上按着 Alt 是在选菜单，也不打字
  const typing = !shortcut && (option || !held.has("Alt")) && key !== "Dead";
  return {
    key,
    code: cap.code,
    windowsVirtualKeyCode: cap.vk,
    ...(typing && { text: key }),
    ...commands,
  };
}
