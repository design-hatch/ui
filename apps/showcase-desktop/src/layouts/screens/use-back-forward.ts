import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { BackForwardProps } from "@/components/ui/title-bar";

/** 走到过最前面的一页，再往前就没有了。刷新以后也还记得 */
let last = 0;

/** 台子和框里的页面共用一份 sessionStorage，各记各的：名字里带上在第几层框里 */
function key() {
  let depth = 0;
  for (let one: Window = window; one !== one.parent; one = one.parent) depth++;
  return `showcase-last-page-${depth}`;
}
/** 刷新、从别的网站退回来时，前面可能还有；新打开的没有。浏览器不让存的时候一碰就报错，当作没有 */
function recall() {
  const [opened] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (!opened || opened.type === "navigate") return 0;
  try {
    return Number(sessionStorage.getItem(key())) || 0;
  } catch {
    return 0;
  }
}
function note(index: number) {
  last = index;
  try {
    sessionStorage.setItem(key(), String(index));
  } catch {
    // 刷新以后就不记得了
  }
}

/** 窗口里的前进和后退，接到路由上。退不了、进不了时按钮变灰 */
export function useBackForward(): BackForwardProps {
  const { history } = useRouter();
  const index = useRouterState({ select: ({ location }) => location.state.__TSR_index ?? 0 });
  const [, redraw] = useState(0);
  useEffect(() => {
    note(Math.max(last, recall()));
    redraw(last);
    return history.subscribe(({ location, action }) => {
      const now = location.state.__TSR_index ?? 0;
      // 打开新的一页，原来前面的就没了
      note(action.type === "PUSH" ? now : Math.max(last, now));
      redraw(now);
    });
  }, [history]);
  return {
    onBack: index > 0 ? () => history.back() : undefined,
    onForward: index < last ? () => history.forward() : undefined,
  };
}
