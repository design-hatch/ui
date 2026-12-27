import { cx, focusInner } from "@/components/ui/lib";

// 列表、表格、树、宫格里一项的几种样子。选中的底色用 lib.ts 的 contentSelected、placeSelected

/**
 * 键盘停在这一项。正在用鼠标时不画：按下 Shift 要连选的那一刻，浏览器会把停着的一项也算成键盘焦点。
 * 根元素上的 data-pointer 由 use-collection.ts 加
 */
export const itemFocus = cx(focusInner, "in-data-pointer:focus-visible:outline-none");

/** 正拖着东西停在这个文件夹上，松手就放进来 */
export const itemDrop = "bg-ui-brand-subtle outline-2 -outline-offset-2 outline-ui-border-selected";

/**
 * 行内的操作，例如“更多”：鼠标移上去、键盘停到这一行、菜单开着时才出现。外面的行写 group/item。
 * 只有键盘停着的那一行能用 Tab 走进来，别的行整个藏起来。同一个元素上写 data-collection-off
 */
export const itemActions = (active: boolean) =>
  active
    ? "opacity-0 group-hover/item:opacity-100 not-in-data-pointer:group-focus-visible/item:opacity-100 has-focus-visible:opacity-100 has-data-popup-open:opacity-100"
    : "invisible group-hover/item:visible has-data-popup-open:visible";

/** 和行内操作同一个位置的文字，操作出现时让开 */
export const itemAside =
  "group-hover/item:invisible not-in-data-pointer:group-focus-visible/item:invisible group-has-data-popup-open/item:invisible group-has-[[data-collection-off]_:focus-visible]/item:invisible";
