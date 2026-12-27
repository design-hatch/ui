"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";
/** 只是路过的：菜单、下拉这类一闪就没的（见 parts/floating.ts 的 floatingMark），和菜单栏 */
const PASSING = "[data-floating], [role=menubar]";

const isFree = (element: HTMLElement) => element.isConnected && !element.matches(":disabled");
const canStop = (element: HTMLElement) =>
  isFree(element) && element.tabIndex >= 0 && element.checkVisibility();

/**
 * 对话框关掉后焦点去哪里：默认回到打开它的地方；那里已经没了（例如删掉的那一行）时，
 * 放到原来排在它后面、现在还在的第一个上，后面没有再往前找。
 * finalFocus 传给 Base UI；settle 在关好以后调用
 */
export function useDialogFocus(
  popup: RefObject<HTMLElement | null>,
  open: boolean,
  focusAfterClose: (() => HTMLElement | null | undefined) | undefined,
) {
  /** 最后停过的地方。从菜单里打开的，要的是菜单按钮，不是菜单里的那一项 */
  const last = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const onFocusIn = ({ target }: FocusEvent) => {
      if (!(target instanceof HTMLElement) || target.closest(PASSING)) return;
      if (!popup.current?.contains(target)) last.current = target;
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [popup]);

  /** 从哪里打开的，那一刻它后面和前面各有什么 */
  const from = useRef<HTMLElement | null>(null);
  const around = useRef<HTMLElement[]>([]);
  /** 是不是用键盘关的。用鼠标的不挪：停在别的按钮上看不出来，再按空格就误点了 */
  const byKeyboard = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    const { activeElement: active, body } = document;
    const here = active instanceof HTMLElement && active !== body && !active.closest(PASSING);
    const origin = here ? active : last.current;
    from.current = origin;
    const all = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element !== origin && !element.closest(PASSING),
    );
    const isAfter = (element: HTMLElement) =>
      origin && origin.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING;
    around.current = origin?.isConnected
      ? [...all.filter(isAfter), ...all.filter((element) => !isAfter(element)).reverse()]
      : [];
    return () => {
      byKeyboard.current = document.activeElement?.matches(":focus-visible") ?? false;
    };
  }, [open]);

  const target = () => {
    if (from.current && isFree(from.current)) return from.current;
    return (byKeyboard.current && around.current.find(canStop)) || false;
  };

  const finalFocus = () => {
    const active = document.activeElement;
    // 已经去了别处，例如接着打开的另一个对话框，不抢回来
    if (active && active !== document.body && !popup.current?.contains(active)) return false;
    return focusAfterClose?.() ?? target();
  };

  // 打开它的那一行和对话框一起被拿掉时，上面还看得到那一行，焦点却放不上去，等都拿掉了再看一次
  const settle = useRef(() => {
    if (from.current && document.activeElement === document.body) {
      const next = target();
      if (next) next.focus();
    }
    from.current = null;
    around.current = [];
  });
  useEffect(() => {
    const { current } = settle;
    return () => void setTimeout(current);
  }, []);

  return { finalFocus, settle: settle.current };
}
