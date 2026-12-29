"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { isVisible } from "@/components/ui/lib";

const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";
const FLOATING = "[data-floating]";
const MENU_BAR = "[role=menubar]";
/** 点完就没的：菜单、下拉选项，和菜单栏 */
const MENUS = `[role=menu], [role=listbox], ${MENU_BAR}`;
/** 不在窗口自己的内容里：菜单、下拉、浮层（见 parts/floating.ts 的 floatingMark），和菜单栏 */
const PASSING = `${FLOATING}, ${MENU_BAR}`;

/**
 * 最后停过的地方。从菜单里打开的，要的是菜单按钮，不是菜单里的那一项。
 * 整页只记一份：用到时才放进来的对话框，也知道之前停在哪里
 */
let last: HTMLElement | null = null;
/** 同上，浮层里的也算：菜单按钮自己在浮层里，浮层还开着时回到它，浮层关了才用 last */
let near: HTMLElement | null = null;
const remember = (element: HTMLElement) => {
  if (!element.closest(MENUS)) near = element;
  if (!element.closest(PASSING)) last = element;
};
if (typeof document !== "undefined") {
  document.addEventListener("focusin", ({ target }) => {
    if (target instanceof HTMLElement) remember(target);
  });
  // 点了空白，焦点哪里都不在，之前停过的就不算了。切到别的应用的不算
  document.addEventListener("focusout", ({ target, relatedTarget }) => {
    if (relatedTarget || !document.hasFocus()) return;
    if (target === last) last = null;
    if (target === near) near = null;
  });
  // Safari 里点按钮，焦点不会停到按钮上，自己记下来
  document.addEventListener(
    "click",
    ({ target }) => {
      if (document.activeElement !== document.body || !(target instanceof Element)) return;
      const pressed = target.closest<HTMLElement>(FOCUSABLE);
      if (pressed) remember(pressed);
    },
    true,
  );
}

/** 停得上去的。浮层里的要浮层还开着，菜单点完就关了 */
const isFree = (element: HTMLElement) =>
  element.isConnected &&
  !element.matches(":disabled") &&
  isVisible(element) &&
  (element.closest(FLOATING)?.matches("[data-open]") ?? true);

/** 从哪里打开的。前面的已经没了，就用后面的 */
type Opened = {
  popup: RefObject<HTMLElement | null>;
  origins: HTMLElement[];
  /** 都没了时，那一刻排在它后面和前面的，由近到远 */
  around: HTMLElement[];
};
/** 开着的、正在关的，从一个里面打开另一个时要找回最早的来处 */
const opened = new Set<Opened>();

function look(popup: Opened["popup"]): Opened {
  const { activeElement: active, body } = document;
  const here =
    active instanceof HTMLElement && active !== body && !active.closest(MENU_BAR) ? active : null;
  const origins = (here && !here.closest(FLOATING) ? [here] : [here, near, last]).filter(
    (element) => element !== null,
  );
  const origin = origins.find((element) => !element.closest(FLOATING));
  const outer = [...opened].find(({ popup: { current } }) =>
    origins.some((element) => current?.contains(element)),
  );
  let around: HTMLElement[] = [];
  if (origin?.isConnected) {
    const scope = outer?.popup.current ?? document;
    const others = [...scope.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element !== origin && !element.closest(PASSING),
    );
    const isAfter = (element: HTMLElement) =>
      origin.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING;
    around = [...others.filter(isAfter), ...others.filter((one) => !isAfter(one)).reverse()];
  }
  // 从另一个对话框里打开的，它跟着关了，就回到打开它的地方
  return {
    popup,
    origins: [...origins, ...(outer?.origins ?? [])],
    around: [...around, ...(outer?.around ?? [])],
  };
}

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
  const from = useRef<Opened | null>(null);
  /** 是不是用键盘关的。用鼠标的不挪：停在别的按钮上看不出来，再按空格就误点了 */
  const byKeyboard = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    if (from.current) opened.delete(from.current);
    from.current = look(popup);
    opened.add(from.current);
    return () => {
      byKeyboard.current = document.activeElement?.matches(":focus-visible") ?? false;
    };
  }, [open, popup]);

  const target = () => {
    if (!from.current) return false;
    const { origins, around } = from.current;
    return (
      origins.find(isFree) ??
      ((byKeyboard.current && around.find((one) => one.tabIndex >= 0 && isFree(one))) || false)
    );
  };

  const finalFocus = () => {
    const active = document.activeElement;
    // 已经去了别处，例如接着打开的另一个对话框，不抢回来
    if (active && active !== document.body && !popup.current?.contains(active)) return false;
    return focusAfterClose?.() ?? target();
  };

  // 打开它的那一行和对话框一起被拿掉时，上面还看得到那一行，焦点却放不上去，等都拿掉了再看一次
  const settle = useRef(() => {
    if (!from.current) return;
    if (document.activeElement === document.body) {
      const next = target();
      if (next) next.focus();
    }
    opened.delete(from.current);
    from.current = null;
  });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const { current } = settle;
    // StrictMode 会先假装拿掉一次，马上又放回来，那一次不算
    clearTimeout(timer.current);
    return () => {
      timer.current = setTimeout(current);
    };
  }, []);

  return { finalFocus, settle: settle.current };
}
