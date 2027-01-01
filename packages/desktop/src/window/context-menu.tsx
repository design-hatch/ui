"use client";

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { tabStopIn } from "@ui/base-web/focus-return";
import {
  type KeyboardEvent,
  memo,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { MenuPanel, type MenuWidth } from "../parts/menu-panel.tsx";
import { useCloseOnBlur } from "../common/platform.tsx";

export type ContextMenuProps = {
  /**
   * MenuItem、MenuDivider、MenuSub、MenuCheck，都从 dropdown-menu 引用。
   * 按选中的内容写的用函数：打开那一刻算一次，开着的时候不再变。什么都不返回就不弹出来。
   * 写成元素的照常跟着变，点了不收起的勾选项（keepOpen）用这一种
   */
  menu: ReactNode | (() => ReactNode);
  /** 最窄多少：sm 200，md 220，lg 240，xl 260 */
  width?: MenuWidth;
  classNames?: { panel?: string };
  /** 这里不用自己的菜单，例如正在改名，交给系统 */
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 在它上面点右键弹出。一整张列表只包一层，菜单按选中的内容写，不要每一行包一个 */
  children: ReactElement;
};

/** 从里面打开的对话框、菜单，在 React 里也是它的下级，事件会传上来，不归这里管 */
const isOutside = ({ currentTarget, target }: SyntheticEvent) =>
  !currentTarget.contains(target as Node);
const skipLayers = (event: SyntheticEvent & { preventBaseUIHandler?: () => void }) => {
  if (isOutside(event)) event.preventBaseUIHandler?.();
};

/** 浏览器没有发 contextmenu 的，补一个，和点右键走同一条路：里面的列表先选中那一项，再弹菜单 */
const sendContextMenu = (target: EventTarget | null, clientX = 0, clientY = 0) =>
  target?.dispatchEvent(
    new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX, clientY }),
  );

/** Mac 上没有菜单键，浏览器也不认 Shift+F10，自己补上。Windows 上浏览器会发 contextmenu */
function openFromKeyboard(event: KeyboardEvent) {
  const wanted =
    /Mac/.test(navigator.userAgent) &&
    ((event.shiftKey && event.key === "F10") || (event.ctrlKey && event.key === "Enter"));
  if (!wanted || isOutside(event)) return;
  event.preventDefault();
  const { left, bottom, width } = (event.target as HTMLElement).getBoundingClientRect();
  sendContextMenu(event.target, left + Math.min(width / 2, 32), bottom);
}

/** 里面的列表刚换了选中，外面还没传回来，见 use-collection.ts。选中的放在路由里的会慢半拍 */
const PENDING = "[data-pending]";
const isPending = (element: Element | null) =>
  !!element && (element.matches(PENDING) || element.querySelector(PENDING) !== null);

const isInMenu = (element: Element | null) => !!element?.closest("[role=menu]");

/** 菜单的内容，still 以后不再重画 */
const Content = memo(
  ({ menu }: Pick<ContextMenuProps, "menu"> & { still: boolean }) =>
    typeof menu === "function" ? menu() : menu,
  (_, { still }) => still,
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
  classNames,
}: ContextMenuProps) {
  const [open, setOpen] = useState(false);
  /** 写成函数的已经算好，定住了 */
  const [fixed, setFixed] = useState(false);
  const trigger = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  /** 打开前停在哪里 */
  const from = useRef<HTMLElement | null>(null);
  const change = (next: boolean) => {
    setOpen(next);
    if (next) {
      setFixed(false);
      // 上一次的还没收完就又点开了，焦点还在菜单里，照旧回原来的地方
      const active = document.activeElement as HTMLElement | null;
      if (!isInMenu(active)) from.current = active;
    }
    onOpenChange?.(next);
  };
  useCloseOnBlur(open, () => change(false));
  // 打开时算好就定住：开着的时候那一项在别处没了，选中的换成了旁边一项，菜单也不会跟着变成对那一项的。
  // 右键刚换的选中还没传回来的，等传回来再定住，不然菜单是对上一项的
  useLayoutEffect(() => {
    if (!open || fixed || !panel || isPending(trigger.current)) return;
    // 没有内容，例如点在空白处：还没画出来就收起，不然是一条空白
    if (!panel.hasChildNodes()) change(false);
    else if (typeof menu === "function") setFixed(true);
  });
  return (
    <BaseContextMenu.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!next || details.event.type !== "touchstart") return change(next);
        // 手指长按直接就要打开，列表还不知道按的是哪一项
        details.cancel();
        const { target, touches } = details.event as TouchEvent;
        sendContextMenu(target, touches[0]?.clientX, touches[0]?.clientY);
      }}
      disabled={disabled}
    >
      <BaseContextMenu.Trigger
        ref={trigger}
        render={children}
        onContextMenu={skipLayers}
        onTouchStart={skipLayers}
        onKeyDown={openFromKeyboard}
      />
      <MenuPanel
        ref={setPanel}
        atPointer
        width={width}
        className={classNames?.panel}
        finalFocus={() => {
          const { activeElement: active } = document;
          const { current: place } = from;
          // 选的那一项自己挪走了焦点，例如“重命名”，不抢回来。原来哪里都没停的也不动
          const moved = active !== document.body && !isInMenu(active);
          if (moved || !place || place === document.body) return false;
          // 那一行从菜单里删掉了，去列表现在停着的那一行。不写的话会回到更早开过菜单的那一行
          return place.isConnected ? place : (tabStopIn(trigger.current) ?? false);
        }}
      >
        {/* 收起的那一下也不重画：点了“删除”，选中的没了，不拦的话菜单会先变成别的几项再消失 */}
        <Content menu={menu} still={fixed || !open} />
      </MenuPanel>
    </BaseContextMenu.Root>
  );
}
