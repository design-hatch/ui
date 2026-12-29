"use client";

import { type PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef } from "react";
import { edgeSpeed } from "@/components/ui/parts/drag-edge";

export type Point = { x: number; y: number };

export type PointerDrag<Item> = {
  /** 光标动了，或者底下的内容滚动了。真的拖起来时先来一次 */
  onMove: (item: Item, at: Point, from: Point) => void;
  /** 松手放下。最后一次 onMove 可能还没画出来，放在哪里照这里的位置算 */
  onDrop: (item: Item, at: Point, from: Point) => void;
  /** 按了 Esc、被系统打断，或者拖着的时候组件没了：放回原处 */
  onCancel: (item: Item) => void;
  /** 拖到谁的边上，谁就跟着滚 */
  scrollers?: (at: Point) => readonly (Element | null | undefined)[];
  /** 一按下就开始：分栏条、滑块、色板。不写时鼠标要先移动几个像素，手指要先按住一会儿 */
  instant?: boolean;
};

/** 鼠标按住移动这么远才算拖，不然是点 */
const SLOP = 4;
/** 手指按住这么久才算拖，单位毫秒。这之前就滑动的是滚动 */
const HOLD = 350;
/** 手指按住时难免会抖一点 */
const SHAKE = 10;

/** 按着的时候不选中文字，也不让浏览器把链接、选中的文字自己拖走 */
const blockNative = (signal: AbortSignal) => {
  for (const name of ["selectstart", "dragstart"])
    document.addEventListener(name, (event) => event.preventDefault(), { signal });
};

/**
 * 按住拖动：鼠标移动几个像素、手指长按以后开始，拖到边上自动滚动，Esc 取消。
 * 拖的时候画什么、放下以后做什么由外面写。press 接在 onPointerDown 上，
 * onClickCapture 也要接上：拖完松手的那一下不算点
 */
export function usePointerDrag<Item>(handlers: PointerDrag<Item>) {
  const latest = useRef(handlers);
  useLayoutEffect(() => {
    latest.current = handlers;
  });
  const dragged = useRef(false);
  /** 正在按着的这一次怎么收拾。离开这一页时还按着，也要收拾干净 */
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);

  const press = (event: ReactPointerEvent, item: Item) => {
    if (event.button !== 0 || !event.isPrimary) return;
    stop.current?.();
    dragged.current = false;
    const { pointerId } = event;
    const mouse = event.pointerType === "mouse";
    const from = { x: event.clientX, y: event.clientY };
    let at: Point = from;
    let active = false;
    let frame = 0;
    const listening = new AbortController();
    const { signal } = listening;

    const begin = () => {
      active = true;
      dragged.current = true;
      latest.current.onMove(item, at, from);
      frame = requestAnimationFrame(scroll);
    };
    const instant = latest.current.instant;
    const hold = mouse || instant ? undefined : setTimeout(begin, HOLD);
    const finish = () => {
      listening.abort();
      clearTimeout(hold);
      cancelAnimationFrame(frame);
      stop.current = undefined;
    };
    // 松手以后的那一下点击马上就来，等它过去再算完
    const release = () => setTimeout(() => (dragged.current = false));
    const cancel = () => {
      finish();
      if (active) latest.current.onCancel(item);
    };
    stop.current = cancel;
    /** 松手没收到：下一次点击不是这次拖动带来的，要照常算 */
    const lost = () => {
      cancel();
      release();
    };
    const scroll = () => {
      frame = requestAnimationFrame(scroll);
      for (const box of latest.current.scrollers?.(at) ?? []) {
        if (!box) continue;
        const { left, right, top, bottom } = box.getBoundingClientRect();
        box.scrollBy(edgeSpeed(at.x, left, right), edgeSpeed(at.y, top, bottom));
      }
    };

    const listen = <Name extends keyof WindowEventMap>(
      name: Name,
      listener: (event: WindowEventMap[Name]) => void,
      options?: AddEventListenerOptions,
    ) => addEventListener(name, listener, { ...options, signal });
    listen("pointermove", (move) => {
      if (move.pointerId !== pointerId) return;
      at = { x: move.clientX, y: move.clientY };
      const moved = Math.hypot(at.x - from.x, at.y - from.y);
      if (active) {
        // 在窗口外面松开的，收不到松手
        if (mouse && move.buttons === 0) lost();
        else latest.current.onMove(item, at, from);
      } else if (!mouse) {
        if (moved > SHAKE) finish();
      } else if (moved >= SLOP) begin();
    });
    // 光标没动，底下的滚了：到边上自己滚的，或者拖着的时候转了滚轮
    listen("scroll", () => active && latest.current.onMove(item, at, from), { capture: true });
    listen("pointerup", (up) => {
      if (up.pointerId !== pointerId) return;
      finish();
      if (!active) return;
      release();
      latest.current.onDrop(item, { x: up.clientX, y: up.clientY }, from);
    });
    listen("pointercancel", (event) => {
      if (event.pointerId === pointerId) lost();
    });
    listen(
      "keydown",
      (key) => {
        if (key.key !== "Escape" || !active) return;
        key.stopPropagation();
        cancel();
        // 这时还按着：松开的那一下也不算点，没松开之前也不能选中文字
        const waiting = new AbortController();
        const done = () => {
          waiting.abort();
          release();
        };
        stop.current = done;
        blockNative(waiting.signal);
        addEventListener("pointerup", done, { signal: waiting.signal });
        addEventListener("pointercancel", done, { signal: waiting.signal });
      },
      { capture: true },
    );
    blockNative(signal);
    // 手指已经拖起来了，页面不跟着滚，也不弹出长按的菜单
    listen("touchmove", (touch) => active && touch.preventDefault(), { passive: false });
    listen("contextmenu", (menu) => !mouse && menu.preventDefault());
    // 切到别的应用了，松手也收不到
    listen("blur", lost);
    if (!instant) return;
    // 光标经过嵌着的网页时，移动和松手也收得到
    event.currentTarget.setPointerCapture(pointerId);
    begin();
  };

  return {
    press,
    /** 接在能点的外框上 */
    onClickCapture: (event: { stopPropagation: () => void; preventDefault: () => void }) => {
      if (!dragged.current) return;
      event.stopPropagation();
      event.preventDefault();
    },
  };
}
