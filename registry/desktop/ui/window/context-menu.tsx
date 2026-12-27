"use client";

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { type KeyboardEvent, memo, type ReactElement, type ReactNode, useState } from "react";
import { MenuPanel, type MenuWidth } from "@/components/ui/parts/menu-panel";
import { useCloseOnBlur } from "@/components/ui/platform";

export type ContextMenuProps = {
  /** MenuItem、MenuDivider、MenuSub、MenuCheck，都从 dropdown-menu 引用。写成函数时，打开那一刻才算 */
  menu: ReactNode | (() => ReactNode);
  /** 最窄多少：sm 200，md 220 */
  width?: MenuWidth;
  /** 这里不用自己的菜单，例如正在改名，交给系统 */
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 在它上面点右键弹出。一整张列表只包一层，菜单按选中的内容写，不要每一行包一个 */
  children: ReactElement;
};

/** Mac 上没有菜单键，浏览器也不认 Shift+F10，自己补上。Windows 上浏览器会发 contextmenu */
function openFromKeyboard(event: KeyboardEvent) {
  const wanted =
    /Mac/.test(navigator.userAgent) &&
    ((event.shiftKey && event.key === "F10") || (event.ctrlKey && event.key === "Enter"));
  if (!wanted) return;
  event.preventDefault();
  const target = event.target as HTMLElement;
  const { left, bottom, width } = target.getBoundingClientRect();
  target.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: left + Math.min(width / 2, 32),
      clientY: bottom,
    }),
  );
}

/**
 * 放在面板里面，打开时才算。收起的那一下不再重画：点了“删除”，选中的没了，
 * 不拦的话菜单会先变成别的几项再消失
 */
const Content = memo(
  ({ menu }: Pick<ContextMenuProps, "menu"> & { open: boolean }) =>
    typeof menu === "function" ? menu() : menu,
  (_, { open }) => !open,
);

/**
 * 右键菜单 ContextMenu：只放和当前内容有关的操作，常用的在上面，删除放最后并单独一组。
 * 不能用的置灰但不隐藏，位置才不会变。右键能做的，别处也要能做：触控板和键盘的人不一定用它
 */
export function ContextMenu({
  menu,
  width = "md",
  disabled,
  onOpenChange,
  children,
}: ContextMenuProps) {
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  useCloseOnBlur(open, () => change(false));
  return (
    <BaseContextMenu.Root open={open} onOpenChange={(next) => change(next)} disabled={disabled}>
      <BaseContextMenu.Trigger render={children} onKeyDown={openFromKeyboard} />
      <MenuPanel atPointer width={width}>
        <Content menu={menu} open={open} />
      </MenuPanel>
    </BaseContextMenu.Root>
  );
}
