type Platform = "mac" | "windows";

// 录入快捷键时哪些组合能用。不引用别的文件，Node 能直接测。写法和 shortcut.ts 存下来的一样。

type Held = { mod: boolean; ctrl: boolean; alt: boolean };

/** 系统先截走，或者按了会出事的组合，后面是系统拿它做什么 */
const RESERVED: Record<Platform, Record<string, string>> = {
  mac: {
    "mod+tab": "切换应用",
    "mod+shift+tab": "切换应用",
    "mod+space": "打开聚焦搜索",
    "mod+alt+space": "在访达里搜索",
    "mod+ctrl+space": "打开表情与符号",
    "ctrl+space": "切换输入法",
    "ctrl+alt+space": "切换输入法",
    "mod+shift+space": "系统操作",
    "mod+shift+3": "截屏",
    "mod+shift+4": "截屏",
    "mod+shift+5": "截屏",
    "mod+shift+6": "截屏",
    "mod+alt+esc": "强制退出应用",
    "mod+ctrl+q": "锁定屏幕",
    "mod+shift+q": "退出登录",
    "ctrl+up": "打开调度中心",
    "ctrl+down": "显示应用的窗口",
    "mod+alt+d": "显示或隐藏程序坞",
  },
  windows: {
    "mod+alt+delete": "打开安全选项",
    "alt+tab": "切换窗口",
    "alt+shift+tab": "切换窗口",
    "alt+esc": "切换窗口",
    "mod+esc": "打开开始菜单",
    "mod+shift+esc": "打开任务管理器",
    "alt+f4": "关闭窗口",
    "alt+space": "打开窗口菜单",
    "mod+space": "切换中英文输入",
  },
};

/** 系统拿这个组合做什么。不归系统时是 undefined */
export function reservedFor(
  shortcut: string,
  platform: Platform,
  /** 全局快捷键，应用在后台时也有效 */
  everywhere = false,
): string | undefined {
  // F12 在 Windows 上留给调试器，注册不了
  if (everywhere && platform === "windows" && shortcut === "f12") return "调试程序";
  return RESERVED[platform][shortcut];
}

const NAMED = new Set([
  "esc",
  "space",
  "enter",
  "tab",
  "backspace",
  "delete",
  "home",
  "end",
  "pageup",
  "pagedown",
  "up",
  "down",
  "left",
  "right",
]);

const isFunctionKey = (key: string) => /^f([1-9]|1[0-2])$/.test(key);

/** 音量、截屏、大写锁定这类键不能当快捷键 */
export const isUsableKey = (key: string) =>
  /^[!-~]$/.test(key) || NAMED.has(key) || isFunctionKey(key);

/** 带着 ⌘、⌃、⌥（Windows 是 Ctrl、Alt）。只带 ⇧ 不算，那是在打大写字母 */
export const hasModifier = ({ mod, ctrl, alt }: Held) => mod || ctrl || alt;

/** 能不能单独用：F1 到 F12 可以，别的至少要带一个修饰键 */
export const standsAlone = (key: string, allowPlain: boolean) => allowPlain || isFunctionKey(key);
