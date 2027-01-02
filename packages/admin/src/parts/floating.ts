import { cx, focusInner, layer } from "../common/lib.ts";
import { popMotion } from "./transitions.ts";

// 下拉选择、下拉菜单和其他浮层共用的样子

/** 浮层的底：下拉、菜单、气泡 */
export const floatingBox = cx(
  "rounded-ui-md bg-ui-bg-raised ground-ui-raised shadow-ui-lg outline-none forced-colors:border",
  popMotion,
);

/** 浮层比屏幕上剩下的地方高时，在里面滚动。放在 Positioner 里 */
export const floatingLayer = "z-50 outline-none";

/** 面板里的一行。键盘和鼠标停在哪一行，由 Base UI 加 data-highlighted */
export const optionRow = cx(
  "relative isolate flex w-full cursor-default items-center gap-2 rounded-ui-md px-2 py-1.5 text-left text-ui-md outline-none select-none",
  "after:absolute after:inset-0 after:-z-1 after:rounded-[inherit]",
  "not-data-disabled:data-highlighted:after:bg-ui-bg-hover",
  "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-solid",
  "data-disabled:text-ui-text-disabled",
);

/** 分组的标题 */
export const groupTitle = "px-2 py-1.5 text-ui-xs font-ui-medium text-ui-text-tertiary";

/** 组和组之间的线 */
export const groupLine =
  "mx-2 my-1 h-px shrink-0 bg-ui-border-default forced-colors:bg-[CanvasText]";

/** 一直露着的列表里的一行，例如级联面板、穿梭框。焦点真的停在这一行上，所以要有焦点描边 */
export const listRow = cx(
  layer,
  focusInner,
  "flex w-full shrink-0 cursor-default items-center gap-2 rounded-ui-md px-2 py-1.5 text-left text-ui-md select-none",
  "not-data-disabled:hover:after:bg-ui-bg-hover data-disabled:text-ui-text-disabled",
);
