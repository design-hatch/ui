import { cx } from "@/components/ui/lib";

// 浮层出现和离开的动效，照 workspace 的 platforms/desktop/README.md“动效”。
// Base UI 出现前加 data-starting-style，离开时加 data-ending-style，动画放完才移除。
// 移动和放大只写在 motion-safe 里：打开“减弱动态效果”时只剩淡入淡出。

const fade = "data-starting-style:opacity-0 data-ending-style:opacity-0";
const leave = "data-ending-style:ease-ui-exit";
/** 正在关的时候点不动，连点两下不会把里面的操作做两次 */
const closed = "data-ending-style:pointer-events-none";

/** 菜单、选项面板、日历、色板、浮层、文字提示：从触发它的控件那边移出 4，离开时只淡出 */
export const popMotion = cx(
  "transition-[opacity,translate] duration-ui-fast ease-ui-enter data-instant:transition-none",
  fade,
  leave,
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1",
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1",
  "motion-safe:data-[side=right]:data-starting-style:-translate-x-1",
  "motion-safe:data-[side=left]:data-starting-style:translate-x-1",
);

/** 右键菜单、批量操作条、拖文件时的放置区：原地淡入，不移动 */
export const fadeMotion = cx(
  "transition-opacity duration-ui-fast ease-ui-enter data-instant:transition-none",
  fade,
  leave,
);

/** 对话框、命令面板：从 95% 放大 */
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

/** 轻提示、传输面板：从下往上移 8 */
export const riseMotion = cx(
  "transition-[opacity,translate] duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  fade,
  leave,
  "motion-safe:data-starting-style:translate-y-2",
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

/** 开关的滑块：滑到另一边 */
export const switchMotion =
  "transition-[translate] duration-ui-normal ease-ui-standard motion-reduce:transition-none";

/** 分段按钮选中的那块、标签页的下划线：滑到新位置 */
export const slideMotion =
  "transition-[translate,width] duration-ui-normal ease-ui-standard motion-reduce:transition-none";

/** 进度条、环形进度：进度变了滑过去。width 和 stroke-dashoffset 只会用到一个 */
export const progressMotion =
  "transition-[width,stroke-dashoffset] duration-ui-normal ease-ui-standard motion-reduce:transition-none";

/** 侧边栏收成图标栏、检查器打开和收起：宽度变化，旁边的内容跟着让。拖动分栏时不要写，要跟手 */
export const sizeMotion =
  "transition-[width,opacity] duration-ui-normal ease-ui-standard motion-reduce:transition-none";
