"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";
/** 菜单、下拉这类一闪就没的，见 parts/floating.ts 的 floatingMark */
const FLOATING = "[data-floating]";
const MODAL = "[data-modal][data-open]";

/** 有没有对话框开着。自己正在关的不算 */
export const hasOpenModal = () => document.querySelector(MODAL) !== null;

const land = (element: HTMLElement) => {
  if (!element.isConnected || element.tabIndex < 0) return false;
  element.focus();
  return document.activeElement === element;
};

/**
 * 对话框关掉后，Base UI 会把焦点放回打开它的地方。那里已经没了（例如删掉的那一行）时，
 * 由这里接着放到原来排在它后面、现在还在的第一个上，后面没有再往前找
 */
export function useDialogFocus(popup: RefObject<HTMLElement | null>, open: boolean) {
  /** 最后停过的地方。从菜单里打开的，要的是菜单按钮，不是菜单里的那一项 */
  const last = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const onFocusIn = ({ target }: FocusEvent) => {
      if (!(target instanceof HTMLElement) || target.closest(FLOATING)) return;
      if (!popup.current?.contains(target)) last.current = target;
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [popup]);

  /** 打开那一刻，它后面和前面各有什么 */
  const around = useRef<HTMLElement[]>([]);
  /** 是不是用键盘关的。用鼠标的不挪：停在别的按钮上看不出来，再按空格就误点了 */
  const byKeyboard = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    const { activeElement } = document;
    const from =
      activeElement instanceof HTMLElement &&
      activeElement !== document.body &&
      !activeElement.closest(FLOATING)
        ? activeElement
        : last.current;
    if (!from?.isConnected) {
      around.current = [];
      return;
    }
    const all = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element !== from && !element.closest(FLOATING),
    );
    const after = all.filter(
      (element) => from.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const before = all.filter((element) => !after.includes(element));
    around.current = [...after, ...before.reverse()];
    return () => {
      byKeyboard.current = document.activeElement?.matches(":focus-visible") ?? false;
    };
  }, [open]);

  /** 关好了、焦点也还过以后调用 */
  const settle = useRef(() => {
    const list = around.current;
    around.current = [];
    if (!byKeyboard.current || document.activeElement !== document.body || hasOpenModal()) return;
    list.some(land);
  });
  // 连同打开它的那一块一起被拿掉时，收不到“关好了”
  useEffect(() => {
    const { current } = settle;
    return () => void setTimeout(current);
  }, []);
  return settle.current;
}
