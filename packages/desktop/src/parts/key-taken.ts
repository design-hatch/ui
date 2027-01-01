/**
 * 这个键是不是已经有人处理了（调了 preventDefault）。停在点不了的按钮上时不能只看这个，例如加载中的、
 * 退到头的“后退”：Base UI 把 Tab 以外的键全拦下，带 ⌘、Ctrl、Alt 的和功能键其实还没人用
 */
export function isTaken({
  defaultPrevented,
  altKey,
  ctrlKey,
  metaKey,
  key,
  target,
}: KeyboardEvent) {
  const swallowed =
    (altKey || ctrlKey || metaKey || /^F\d/.test(key)) &&
    target instanceof Element &&
    target.matches("[aria-disabled=true]");
  return defaultPrevented && !swallowed;
}
