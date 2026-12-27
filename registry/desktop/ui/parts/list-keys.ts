export type ListAction = "open" | "preview" | "rename" | "cut" | "copy" | "paste" | "delete";

// 列表、表格、树、文件宫格共用的按键，照 workspace 的 platforms/desktop/README.md“键盘操作”。
// 两个系统的差别都写在这里。不依赖界面，测试直接加载这个文件

/** 一次按键里用得到的几样，React 和浏览器的 KeyboardEvent 都能直接传 */
type KeyPress = {
  key: string;
  code: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
};

const MOVES = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  PageUp: "pageUp",
  PageDown: "pageDown",
  Home: "home",
  End: "end",
} as const;

export type ListCommand =
  | {
      type: "move";
      to: (typeof MOVES)[keyof typeof MOVES];
      /** toggle 只移动焦点，range 连着选 */
      held: { toggle: boolean; range: boolean };
    }
  | { type: "action"; action: ListAction }
  | { type: "toggle" | "selectAll" | "escape" }
  /** 直接打字，跳到名称以它开头的一项 */
  | { type: "letter"; letter: string };

/**
 * 这次按键是什么操作。不归它管的是 null，照常往外传。
 * can 是页面接了哪些；typing 是正在连着打字，这时空格算文字
 */
export function commandOf(
  press: KeyPress,
  { mac, can, typing = false }: { mac: boolean; can: ReadonlySet<ListAction>; typing?: boolean },
): ListCommand | null {
  const { key, code, shiftKey: shift, ctrlKey: ctrl, metaKey: meta, altKey: alt } = press;
  /** ⌘ 或 Ctrl，另一个没按 */
  const main = mac ? meta && !ctrl : ctrl && !meta;
  const plain = !ctrl && !meta && !alt;
  /** 只移动焦点、加选用的键：macOS 是 ⌥，因为 ⌘空格、Ctrl 加方向键归系统 */
  const apart = !shift && (mac ? alt && !ctrl && !meta : main && !alt);
  const act = (action: ListAction): ListCommand | null =>
    can.has(action) ? { type: "action", action } : null;

  if (mac && main && !shift && !alt && key === "ArrowDown") return act("open");
  const to = Object.hasOwn(MOVES, key) ? MOVES[key as keyof typeof MOVES] : undefined;
  if (to && plain) return { type: "move", to, held: { toggle: false, range: shift } };
  if (to && apart) return { type: "move", to, held: { toggle: true, range: false } };

  // ⌥空格打出来的是另一种空格，只能认是哪个键
  if (code === "Space" && apart) return { type: "toggle" };
  if (key === " " && plain && !shift) {
    if (typing) return { type: "letter", letter: " " };
    return act("preview") ?? { type: "toggle" };
  }
  if (plain && !shift) {
    if (key === "Escape") return { type: "escape" };
    if (key === "F2") return act("rename");
    if (key === "Enter") return (mac ? act("rename") : null) ?? act("open");
    if (key === "Delete" && !mac) return act("delete");
  }
  if (main && !shift && !alt) {
    if (key === "Backspace" && mac) return act("delete");
    // 键盘布局打不出拉丁字母时，照按键的位置算
    const letter = /^[a-z]$/i.test(key)
      ? key.toLowerCase()
      : code.replace(/^Key/, "").toLowerCase();
    if (letter === "a") return { type: "selectAll" };
    if (letter === "o") return act("open");
    if (letter === "x") return act("cut");
    if (letter === "c") return act("copy");
    if (letter === "v") return act("paste");
    return null;
  }
  if (plain && [...key].length === 1) return { type: "letter", letter: key };
  return null;
}
