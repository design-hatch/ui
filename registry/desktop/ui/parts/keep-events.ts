import type { SyntheticEvent } from "react";

const stop = (event: SyntheticEvent) => event.stopPropagation();

/**
 * 写在对话框最外层。对话框画在窗口最上面，在 React 里却还是写它的那一行、那张列表的下级：
 * 不挡的话，里面的点按和右键会传过去，选中那一行、弹出它的菜单。
 * 按键不挡：页面写了 inDialog 的快捷键还要收
 */
export const keepEvents = {
  onPointerDown: stop,
  onMouseDown: stop,
  onClick: stop,
  onDoubleClick: stop,
  onContextMenu: stop,
};
