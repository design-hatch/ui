import type { ScreenName } from "../layouts/names";
import type { Platform } from "../platform";

export type Size = { width: number; height: number };

export type ScreenSetup = Size & {
  /** 能不能拖边改大小。登录、更新、偏好设置这类窗口大小是固定的 */
  resizable: boolean;
  /** 不是一个窗口：整个桌面，窗口放在上面；或者一张对照表。没有窗口的描边和影子 */
  desktop: boolean;
  /** 设计稿按哪个平台画。没写的跟着平台开关，开关没动过时是 macOS */
  platform?: Platform;
  /** 只有这一个平台的样子，开关换不了 */
  platformFixed: boolean;
  /** 打开时窗口就没有焦点 */
  inactive: boolean;
};

const MAIN: Size = { width: 1104, height: 688 };
const SMALLEST: Size = { width: 720, height: 480 };
const FULL: Size = { width: 1440, height: 900 };

/** 台子上的三档大小 */
export const PRESETS = [
  { value: "smallest", label: "最小", size: SMALLEST },
  { value: "regular", label: "常规", size: MAIN },
  { value: "full", label: "全屏", size: FULL },
] as const;

/** 窗口再小就放不下了 */
export const MIN_SIZE = SMALLEST;

export const sameSize = (a: Size, b: Size) => a.width === b.width && a.height === b.height;

/** 铺满屏幕：没有圆角、描边和影子，macOS 的圆钮藏起来 */
export const isFullScreen = (size: Size) => sameSize(size, FULL);

const fixed = (width: number, height: number): Partial<ScreenSetup> => ({
  width,
  height,
  resizable: false,
});
const SMALL_WINDOW: Partial<ScreenSetup> = { ...fixed(816, 520), desktop: true };
const SIGN_IN = fixed(440, 640);
const GUIDE = fixed(800, 520);
const PREFERENCES = fixed(880, 640);
const UPDATE = fixed(520, 440);

/** 只写和主窗口不一样的。大小照画板 */
const SETUPS: Partial<Record<ScreenName, Partial<ScreenSetup>>> = {
  主窗口_失去焦点: { inactive: true },
  窗口缩放_最小: SMALLEST,
  窗口缩放_全屏: FULL,
  系统差异_macOS: { ...fixed(1104, 688), desktop: true, platform: "mac", platformFixed: true },
  系统差异_Windows: {
    ...fixed(1104, 688),
    desktop: true,
    platform: "windows",
    platformFixed: true,
  },
  // 两边并排，各自定平台。外面只能是 macOS：Windows 的样子会一直管到里面
  系统差异_对照: { ...fixed(1104, 688), desktop: true, platform: "mac", platformFixed: true },
  启动_启动画面: fixed(480, 300),
  启动_欢迎页: GUIDE,
  启动_首次引导_1: GUIDE,
  启动_首次引导_3: GUIDE,
  账号_登录: SIGN_IN,
  账号_密码错误: SIGN_IN,
  账号_等待浏览器: SIGN_IN,
  偏好设置_常规: PREFERENCES,
  偏好设置_快捷键: PREFERENCES,
  偏好设置_搜索设置: PREFERENCES,
  小窗口_托盘菜单: SMALL_WINDOW,
  小窗口_托盘面板: { ...SMALL_WINDOW, platform: "windows" },
  小窗口_悬浮窗: SMALL_WINDOW,
  小窗口_快速输入: SMALL_WINDOW,
  系统_有新版本: UPDATE,
  系统_正在下载: UPDATE,
  系统_关于: fixed(320, 400),
  系统_权限引导: fixed(560, 496),
  系统_恢复: UPDATE,
};

export const setupOf = (name: ScreenName): ScreenSetup => ({
  ...MAIN,
  resizable: true,
  desktop: false,
  platformFixed: false,
  inactive: false,
  ...SETUPS[name],
});

/** 每一屏多大，写在目录里 */
export const sizeText = ({ width, height }: Size) => `${width} × ${height}`;
