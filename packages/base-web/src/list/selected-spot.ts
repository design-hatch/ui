"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";

type Spot = {
  /** 离外层左边多远 */
  left: number;
  /** 有多宽 */
  width: number;
  /** 选中的换了才滑，只是宽度变了直接跟上 */
  slide: boolean;
};

/**
 * 选中的那一项在哪里、多宽，用来画滑过去的底色或下划线。选中的一项写上 data-selected，外层写 relative。
 * 量到之前是 null，服务端输出的页面也是，这时由选中的一项自己画，不会先空着再出现
 */
export function useSelectedSpot(
  root: RefObject<HTMLElement | null>,
  current: unknown,
): Spot | null {
  const [spot, setSpot] = useState<(Spot & { of: unknown }) | null>(null);

  const place = () =>
    setSpot((last) => {
      const item = root.current?.querySelector<HTMLElement>("[data-selected]");
      if (!item) return null;
      const { offsetLeft: left, offsetWidth: width } = item;
      if (last && last.of === current && last.left === left && last.width === width) return last;
      return { of: current, left, width, slide: last !== null && last.of !== current };
    });

  useLayoutEffect(place);

  const latest = useRef(place);
  useEffect(() => {
    latest.current = place;
  });

  // 字体晚一步加载好、窗口变宽时，位置会变
  useEffect(() => {
    if (!root.current) return;
    const observer = new ResizeObserver(() => latest.current());
    observer.observe(root.current);

    // 同一排的都要看着：前面的变宽，选中的自己没变也会被推开
    let at = root.current.querySelector("[data-selected]");
    while (at?.parentElement && at !== root.current) {
      for (const item of at.parentElement.children) observer.observe(item);
      at = at.parentElement;
    }

    return () => observer.disconnect();
  }, [root, current]);

  return spot;
}

/** 选中的是哪一项。它已经不在了，或者一开始就没写时，算第一个没禁用的，不会一项都没选中 */
export function selectedOf(
  options: readonly {
    /** 这一项的值，和 wanted 比 */
    value: string;
    /** 点不了的不会被自动选中 */
    disabled?: boolean;
  }[],
  wanted: string | undefined,
): string {
  const kept =
    options.find(({ value }) => value === wanted) ??
    options.find(({ disabled }) => !disabled) ??
    options[0];
  return kept?.value ?? "";
}
