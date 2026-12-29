import { cx, focusInner, layer, noDrag } from "@/components/ui/lib";
import { popMotion } from "@/components/ui/parts/transitions";

// 菜单、下拉选择、浮层、对话框共用的样子

/** 两层影子叠在一起，压在白卡片上才看得清边缘。Windows 高对比度会去掉影子，补一条真的边 */
export const floatingShadow =
  "shadow-[var(--shadow-ui-lg),0_3px_10px_var(--ui-shadow-lg-color)] forced-colors:border";

/** 浮层的底，不带动效 */
export const floatingBase = cx(
  "rounded-ui-lg bg-ui-bg-raised outline-none",
  floatingShadow,
  noDrag,
);

/** 菜单、下拉选择、浮层的面板。内边距自己写，菜单和选项是 p-1。同一个元素上写 {...floatingMark} */
export const floatingBox = cx(floatingBase, popMotion);

/** 写在 Positioner 上 */
export const floatingLayer = "z-50 outline-none";

/**
 * 写在菜单、下拉、浮层、命令面板的面板上：开着时窗口框临时关掉标题栏的拖动，
 * 点标题栏才能把它收起来。对话框不写，开着对话框也能拖窗口
 */
export const floatingMark = { "data-floating": "" } as const;

/** 写在对话框、命令面板的面板上：开着时底下的快捷键都不触发，见 use-shortcut.ts */
export const modalMark = { "data-modal": "" } as const;

/** 菜单、选项的一行。键盘和鼠标停在哪一行，由 Base UI 加 data-highlighted */
export const menuRow = cx(
  "relative isolate flex min-h-8 w-full shrink-0 cursor-default items-center gap-2 rounded-ui-md px-2 py-1 text-left text-ui-sm outline-none select-none",
  "after:absolute after:inset-0 after:-z-1 after:rounded-[inherit]",
  "not-data-disabled:data-highlighted:after:bg-ui-bg-pressed",
  "data-disabled:text-ui-text-disabled",
  // 高对比度下看不出底色，给停着的一行描边
  "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-solid",
);

/** 分组的标题 */
export const groupTitle = "px-2 py-1.5 text-ui-xs text-ui-text-tertiary";

/** 组和组之间的线 */
export const groupLine = "mx-2 my-1 shrink-0 border-t border-ui-border-default";

/** 一直露着的列表里的一行。焦点真的停在这一行上，所以要有焦点描边 */
export const listRow = cx(
  layer,
  focusInner,
  "flex min-h-8 w-full shrink-0 cursor-default items-center gap-2 rounded-ui-md px-2 py-1 text-left text-ui-sm select-none",
  "not-data-disabled:hover:after:bg-ui-bg-hover data-disabled:text-ui-text-disabled",
);

/** 对话框下面的遮罩，只盖住自己的窗口。不写 noDrag，标题栏那一条还能拖动窗口 */
export const backdrop = "absolute inset-0 z-40 bg-ui-bg-overlay";

/** 命令面板下面的遮罩：八成的窗口底色 */
export const paletteBackdrop = "absolute inset-0 z-40 bg-ui-bg-page/80";
