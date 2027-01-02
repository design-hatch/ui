"use client";

// Windows 的标题栏量自己放不放得下，告诉里面的搜索框和菜单栏要不要收

import {
  createContext,
  type RefObject,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { fitTitleBar, ROOMY, type TitleBarFit } from "./title-bar-fit.ts";

type Slot = {
  folded: boolean;
  /** 报上来按哪一块量宽度。不在标题栏里的不算，例如从里面打开的浮层里的搜索框，这时没有返回 */
  join: (element: HTMLElement) => (() => void) | undefined;
};

/** 不在 Windows 的标题栏里时是 null */
export const TitleBarMenu = createContext<Slot | null>(null);
export const TitleBarSearch = createContext<
  (Slot & { onBusyChange: (busy: boolean) => void }) | null
>(null);

/** 一直报着按哪一块量，返回现在收没收 */
export function useFolded(slot: Slot | null, measured: () => HTMLElement | null): boolean {
  const [joined, setJoined] = useState(false);
  const latest = useRef(measured);
  useLayoutEffect(() => {
    latest.current = measured;
  });
  const folded = joined && !!slot?.folded;
  const join = slot?.join;
  // 收起以后量的是另一块，重新报一次
  useLayoutEffect(() => {
    const element = latest.current();
    const leave = element && join?.(element);
    setJoined(!!leave);
    return leave || undefined;
  }, [join, folded]);
  return folded;
}

/** 搜索框收着时正在用就展开：光标在里面，或者写了字。返回现在是不是一个图标 */
export function useFoldedSearch(
  box: RefObject<HTMLElement | null>,
  input: RefObject<HTMLInputElement | null>,
): boolean {
  const slot = use(TitleBarSearch);
  const folded = useFolded(slot, () => box.current);
  const [inside, setInside] = useState(false);
  const [filled, setFilled] = useState(false);
  const busy = inside || filled;

  const inBar = !!slot;
  useLayoutEffect(() => {
    if (inBar) setFilled(!!input.current?.value);
  });

  useLayoutEffect(() => {
    if (!folded) return;
    const within = (target: unknown) => target instanceof Node && !!box.current?.contains(target);
    // 切到别的应用时焦点其实还在原处，不算离开
    const look = () => {
      if (!document.hasFocus()) return;
      setInside(within(document.activeElement));
      setFilled(!!input.current?.value);
    };
    look();
    // 鼠标要等松开再收：按着的时候收，要点的按钮会从鼠标底下挪走
    let pressed = false;
    const onDown = () => {
      pressed = true;
    };
    const onUp = () => {
      pressed = false;
      // 松开以后马上还有一下点击，等它过去
      setTimeout(look);
    };
    const onFocusIn = ({ target }: FocusEvent) => {
      if (!pressed || within(target)) look();
    };
    const onFocusOut = ({ relatedTarget }: FocusEvent) => {
      // 哪里都没去，例如按了 Esc。去了别处的等 focusin
      if (!pressed && !relatedTarget) queueMicrotask(look);
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("focusin", onFocusIn);
    window.addEventListener("focusout", onFocusOut);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("focusout", onFocusOut);
    };
  }, [folded, box, input]);

  const report = slot?.onBusyChange;
  useLayoutEffect(() => {
    if (folded) report?.(busy);
  }, [folded, busy, report]);
  return folded && !busy;
}

const px = (value: string) => Number.parseFloat(value) || 0;
/** 排版时用的宽，精确到 1/64。不用 getBoundingClientRect：窗口打开时带着缩放 */
const widthOf = (element: Element) => Math.round(px(getComputedStyle(element).width) * 64) / 64;

/** 一点不收时的宽 */
function naturalWidths(center: HTMLElement, inner: HTMLElement | null) {
  center.style.flex = "0 0 max-content";
  const widths = { center: widthOf(center), inner: inner ? widthOf(inner) : 0 };
  center.style.flex = "";
  return widths;
}

/** 里面的先报上来，这时标题栏自己的 ref 还没有，所以从它往外找 */
const inHere = (element: HTMLElement) => element.closest("[data-title-bar]") !== null;

/** 标题栏用：返回现在收哪些，还有要写在各处的 ref 和 context。on 为 false 时什么都不量 */
export function useTitleBarRoom(on: boolean, title: boolean) {
  const bar = useRef<HTMLElement>(null);
  const leading = useRef<HTMLDivElement>(null);
  const center = useRef<HTMLDivElement>(null);
  const trailing = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLSpanElement>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [fit, setFit] = useState<TitleBarFit>(ROOMY);
  /** 搜索框旁边的东西有多宽。收成图标以后量不准，用收之前的 */
  const beside = useRef(0);

  const measure = useRef(() => {});
  useLayoutEffect(() => {
    measure.current = () => {
      // 藏起来时量到的是 0，不算变窄。刚收起、展开时那一块已经换掉了，它重新报上来以后再量
      if (!on || !bar.current?.offsetWidth || !button.current || !right.current) return;
      if (menu?.isConnected === false || search?.isConnected === false) return;
      const style = getComputedStyle(bar.current);
      const one = widthOf(button.current);
      const whole = menu ? widthOf(menu) : undefined;
      const middle =
        center.current && !(search && fit.search)
          ? naturalWidths(center.current, search)
          : undefined;
      if (search && middle) beside.current = Math.max(0, middle.center - middle.inner);
      const tools = leading.current ? widthOf(leading.current) : 0;
      const controls = right.current.lastElementChild;
      const next = fitTitleBar({
        width: widthOf(bar.current) - px(style.paddingLeft) - px(style.paddingRight),
        gap: px(style.columnGap),
        button: one,
        leading: tools - (fit.menu ? one : (whole ?? 0)),
        menu: whole,
        title,
        search: search ? { beside: beside.current, busy } : undefined,
        center: search ? undefined : middle?.center,
        trailing: trailing.current ? widthOf(trailing.current) : 0,
        controls: controls ? widthOf(controls) : 0,
      });
      setFit((last) =>
        (Object.keys(next) as (keyof TitleBarFit)[]).every((key) => next[key] === last[key])
          ? last
          : next,
      );
    };
    measure.current();
  });

  // 每一块都可能后来才有，或者换成另一个，所以每次画完都看一遍有没有新的
  const observer = useRef<ResizeObserver>(undefined);
  const watched = useRef(new Set<Element>());
  useEffect(() => {
    const now = new Set<Element>();
    if (on)
      for (const element of [
        bar.current,
        leading.current,
        center.current,
        trailing.current,
        right.current?.lastElementChild,
        menu,
      ])
        if (element) now.add(element);
    observer.current ??= new ResizeObserver(() => measure.current());
    for (const element of now) if (!watched.current.has(element)) observer.current.observe(element);
    for (const element of watched.current)
      if (!now.has(element)) observer.current.unobserve(element);
    watched.current = now;
  });
  useEffect(
    () => () => {
      observer.current?.disconnect();
      observer.current = undefined;
      watched.current = new Set();
    },
    [],
  );

  const joinMenu = useCallback((element: HTMLElement) => {
    if (!inHere(element)) return;
    setMenu(element);
    return () => setMenu((last) => (last === element ? null : last));
  }, []);
  /** 放了几个搜索框时只收第一个 */
  const taken = useRef<HTMLElement>(undefined);
  const joinSearch = useCallback((element: HTMLElement) => {
    if (taken.current || !inHere(element)) return;
    taken.current = element;
    setSearch(element);
    return () => {
      taken.current = undefined;
      setSearch(null);
      setBusy(false);
    };
  }, []);
  const menuSlot = useMemo(
    () => (on ? { folded: fit.menu, join: joinMenu } : null),
    [on, fit.menu, joinMenu],
  );
  const searchSlot = useMemo(
    () => (on ? { folded: fit.search, join: joinSearch, onBusyChange: setBusy } : null),
    [on, fit.search, joinSearch],
  );

  return {
    fit: on ? fit : ROOMY,
    /** 有能收的东西时，标题最短留一点 */
    foldable: on && !!(menu || search),
    /** 搜索框现在是一个图标 */
    iconic: on && fit.search && !busy,
    refs: { bar, leading, center, trailing, right, button },
    menuSlot,
    searchSlot,
  };
}
