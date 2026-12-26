import { cx } from "@/components/ui/lib";

// 出现和离开的动效，照 workspace 的 platforms/web/README.md“动效”。
// Base UI 出现前加 data-starting-style，离开时加 data-ending-style，动画放完才移除。
// 移动和放大只写在 motion-safe 里：打开“减弱动态效果”时只剩淡入淡出。

const fade = "data-starting-style:opacity-0 data-ending-style:opacity-0";
const leave = "data-ending-style:ease-ui-exit";
/** 正在关的时候点不动，连点两下不会把里面的操作做两次 */
const closed = "data-ending-style:pointer-events-none";

/** 文字提示、下拉选择：从触发它的控件那边移出 4 */
export const popMotion = cx(
  "transition-[opacity,translate] duration-ui-fast ease-ui-enter data-instant:transition-none",
  fade,
  leave,
  "motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1",
  "motion-safe:data-[side=top]:data-starting-style:translate-y-1",
  "motion-safe:data-[side=right]:data-starting-style:-translate-x-1",
  "motion-safe:data-[side=left]:data-starting-style:translate-x-1",
);

/** 下拉大菜单：从导航下边移出 4，收起时只淡出 */
export const megaMenuMotion = cx(
  "transition-[opacity,translate] duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  fade,
  leave,
  closed,
  "motion-safe:data-starting-style:-translate-y-1",
);

/** 移动端菜单：手机上淡入，平板上从右边滑入 */
export const mobileMenuMotion = cx(
  "transition-[opacity,translate] duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  "ui-tablet:duration-ui-slow ui-tablet:data-ending-style:duration-ui-normal",
  leave,
  closed,
  "max-ui-tablet:data-starting-style:opacity-0 max-ui-tablet:data-ending-style:opacity-0",
  "motion-safe:ui-tablet:data-starting-style:translate-x-full motion-safe:ui-tablet:data-ending-style:translate-x-full",
  "motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0",
);

/** 平板上移动端菜单下面的遮罩，和菜单一样长 */
export const mobileMenuBackdropMotion = cx(
  "transition-opacity duration-ui-slow ease-ui-enter data-ending-style:duration-ui-normal",
  fade,
  leave,
);

const expand = cx(
  "overflow-hidden transition-[height] duration-ui-normal ease-ui-enter data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none",
  leave,
);

/** 向下展开，配合 Base UI 的 Accordion 用 */
export const accordionMotion = cx(
  "h-(--accordion-panel-height) data-ending-style:duration-ui-fast",
  expand,
);

/** 关掉公告条、横幅时收起，下面的内容补上来。配合 Base UI 的 Collapsible 用 */
export const dismissMotion = cx("h-(--collapsible-panel-height)", expand);

/** 开关的滑块：滑到另一边 */
export const switchMotion =
  "transition-[translate] duration-ui-normal ease-ui-standard motion-reduce:transition-none";
/** 分段控件的底色、标签页的下划线和底色：滑到新位置 */
export const slideMotion =
  "transition-[translate,width] duration-ui-normal ease-ui-standard motion-reduce:transition-none";

/** 回到顶部：出现时淡入并上移 8。一直留在页面里，用 data-shown 说明在不在 */
export const riseMotion = cx(
  "transition-[opacity,translate,visibility] duration-ui-normal ease-ui-enter",
  "not-data-shown:pointer-events-none not-data-shown:invisible not-data-shown:opacity-0 not-data-shown:duration-ui-fast not-data-shown:ease-ui-exit",
  "motion-safe:not-data-shown:translate-y-2",
);

/** 展开侧边目录里的一组。配合 Base UI 的 Collapsible 用 */
export const collapseMotion = cx(
  "h-(--collapsible-panel-height) data-ending-style:duration-ui-fast",
  expand,
);

/** 从按钮打开的一列内容：手机上从底部滑入，平板上淡入并从 95% 放大，和对话框一样 */
export const sheetMotion = cx(
/** 对话框：手机上从底部滑入，平板和桌面从 95% 放大 */
export const dialogMotion = cx(
  "transition-[opacity,translate,scale] duration-ui-slow ease-ui-enter data-ending-style:duration-ui-normal",
  "ui-tablet:duration-ui-normal ui-tablet:data-ending-style:duration-ui-fast",
  leave,
  closed,
  "motion-safe:max-ui-tablet:data-starting-style:translate-y-full motion-safe:max-ui-tablet:data-ending-style:translate-y-full",
  "ui-tablet:data-starting-style:opacity-0 ui-tablet:data-ending-style:opacity-0",
  "ui-tablet:data-starting-style:opacity-0 ui-tablet:data-ending-style:opacity-0",
  "motion-safe:max-ui-tablet:data-starting-style:translate-y-full motion-safe:max-ui-tablet:data-ending-style:translate-y-full",
  "motion-safe:ui-tablet:data-starting-style:scale-95 motion-safe:ui-tablet:data-ending-style:scale-95",
  "motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0",
);

/** sheetMotion 下面的遮罩，和它一样长 */
export const sheetBackdropMotion = cx(
  "transition-opacity duration-ui-slow ease-ui-enter data-ending-style:duration-ui-normal ui-tablet:duration-ui-normal ui-tablet:data-ending-style:duration-ui-fast",
  fade,
  leave,
/** 对话框下面的遮罩，和对话框一样长 */
export const dialogBackdropMotion = cx(
  "transition-opacity duration-ui-slow ease-ui-enter data-ending-style:duration-ui-normal",
  "ui-tablet:duration-ui-normal ui-tablet:data-ending-style:duration-ui-fast",
  fade,
  leave,
);

/** 盖住整个屏幕、自己不移动的：分享引导、遮挡操作的加载 */
export const coverMotion = cx(
  "transition-opacity duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  fade,
  leave,
  closed,
);

/** 轻提示：手机上从下往上移 8，平板和桌面从上往下移 8 */
export const toastMotion = cx(
  "transition-[opacity,translate] duration-ui-normal ease-ui-enter data-ending-style:duration-ui-fast",
  fade,
  leave,
  closed,
  "motion-safe:max-ui-tablet:data-starting-style:translate-y-2 motion-safe:max-ui-tablet:data-ending-style:translate-y-2",
  "motion-safe:ui-tablet:data-starting-style:-translate-y-2 motion-safe:ui-tablet:data-ending-style:-translate-y-2",
);
