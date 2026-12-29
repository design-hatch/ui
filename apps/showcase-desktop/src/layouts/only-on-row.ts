import type { MouseEvent } from "react";

/**
 * 写在 ContextMenu 外面一层的 onContextMenuCapture 上：点在行与行之间、最下面的空白上时不弹菜单，
 * 那里没有能操作的东西，弹出来是空的，或者还是上一行的
 */
export const onlyOnRow = (row: string) => (event: MouseEvent) => {
  if (event.target instanceof Element && event.target.closest(row)) return;
  event.preventDefault();
  event.stopPropagation();
};
