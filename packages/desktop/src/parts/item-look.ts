import { cx, focusInner } from "../common/lib.ts";

// 列表、表格、树、宫格里一项的样子。选中的底色用 lib.ts 的 contentSelected、currentSelected

/**
 * 键盘停在这一项。正在用鼠标时不画：按下 Shift 要连选的那一刻，浏览器会把停着的一项也算成键盘焦点。
 * 根元素上的 data-pointer 由 use-collection.ts 加
 */
export const itemFocus = cx(focusInner, "in-data-pointer:focus-visible:outline-none");

/**
 * 高对比度下看不出底色，给选中的描一圈细边。键盘停着的已经有粗的，不用描；
 * 用鼠标点的那一项也会被算成键盘焦点，itemFocus 又不画，所以正在用鼠标时都描上
 */
export const itemPicked =
  "forced-colors:data-picked:-outline-offset-1 forced-colors:data-picked:not-focus-visible:outline forced-colors:in-data-pointer:data-picked:outline-1 forced-colors:in-data-pointer:data-picked:outline-solid";

/** 正在改名的一项 */
export const itemRename = "bg-ui-brand-muted ground-ui-picked";

/** 正拖着东西停在这个文件夹上，松手就放进来 */
export const itemDrop = "bg-ui-brand-subtle outline-2 -outline-offset-2 outline-ui-border-selected";

/**
 * 行内的操作，例如“更多”：鼠标移上去、键盘停到这一行、菜单开着时才出现；触屏没有悬停，一直露着。
 * 外面的行写 group/item。只有键盘停着的那一行能用 Tab 走进来，别的行整个藏起来。同一个元素上写 data-collection-off
 */
export const itemActions = (active: boolean) =>
  active
    ? "opacity-0 pointer-coarse:opacity-100 group-hover/item:opacity-100 not-in-data-pointer:group-focus-visible/item:opacity-100 has-focus-visible:opacity-100 has-data-popup-open:opacity-100"
    : "invisible pointer-coarse:visible group-hover/item:visible has-data-popup-open:visible";

/** 和行内操作同一个位置的文字，操作出现时让开。触屏上操作一直在，两个并排放，不用让 */
export const itemAside =
  "pointer-coarse:visible! group-hover/item:invisible not-in-data-pointer:group-focus-visible/item:invisible group-has-data-popup-open/item:invisible group-has-[[data-collection-off]_:focus-visible]/item:invisible";
