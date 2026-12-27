import { cx } from "@/components/ui/lib";

// 浮层出现和离开的动效，照 workspace 的 platforms/admin/README.md“动效”。
// Base UI 出现前加 data-starting-style，离开时加 data-ending-style，动画放完才移除。
// 移动和放大只写在 motion-safe 里：打开“减弱动态效果”时只剩淡入淡出。

const fade = "data-starting-style:opacity-0 data-ending-style:opacity-0";
const leave = "data-ending-style:ease-ui-exit";
/** 正在关的时候点不动，连点两下不会把里面的操作做两次 */
const closed = "data-ending-style:pointer-events-none";

/** 下拉、菜单、气泡、文字提示：从触发它的控件那边移出 4 */
export const popMotion = cx(
  "transition-[opacity,translate] duration-ui-fast ease-ui-enter data-instant:transition-none",
  fade,
  leave,
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1",
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1",
  "motion-safe:data-[side=right]:data-starting-style:-translate-x-1",
  "motion-safe:data-[side=left]:data-starting-style:translate-x-1",
);

/** 对话框、二次确认：从 95% 放大 */
export const centerMotion = cx(
  "transition-[opacity,scale] duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  fade,
  leave,
  closed,
  "motion-safe:data-starting-style:scale-95 motion-safe:data-ending-style:scale-95",
);

/** 对话框下面的遮罩 */
export const backdropMotion = cx(
  "transition-opacity duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  fade,
  leave,
);

/** 轻提示、通知：从上往下移 8 */
export const dropMotion = cx(
  "transition-[opacity,translate] duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  fade,
  leave,
  "motion-safe:data-starting-style:-translate-y-2",
);

/** 展开和收起，配合 Base UI 的 Collapsible 用 */
export const expandMotion = cx(
  "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-ui-normal ease-ui-enter",
  "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-ui-fast motion-reduce:transition-none",
  leave,
);

/** 折叠面板向下展开，配合 Base UI 的 Accordion 用 */
export const accordionMotion = cx(
  "h-(--accordion-panel-height) overflow-hidden transition-[height] duration-ui-normal ease-ui-enter",
  "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-ui-fast motion-reduce:transition-none",
  leave,
);

const slide = cx(
  "transition-[opacity,translate] duration-ui-slow ease-ui-enter data-ending-style:duration-ui-normal",
  leave,
  closed,
  "motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0",
);

/** 抽屉：从右边滑入。打开“减弱动态效果”时改成淡入淡出 */
export const drawerMotion = cx(
  slide,
  "motion-safe:data-starting-style:translate-x-full motion-safe:data-ending-style:translate-x-full",
);

/** 手机上的菜单：和抽屉一样，从左边滑入 */
export const menuDrawerMotion = cx(
  slide,
  "motion-safe:data-starting-style:-translate-x-full motion-safe:data-ending-style:-translate-x-full",
);

/** 抽屉下面的遮罩，和抽屉一样长 */
export const drawerBackdropMotion = cx(
  "transition-opacity duration-ui-slow ease-ui-enter data-ending-style:duration-ui-normal",
  fade,
  leave,
);
