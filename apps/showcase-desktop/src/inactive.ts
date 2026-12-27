import { useSyncExternalStore } from "react";
import { dropFromUrl, fromUrl } from "./url-choice";

const listeners = new Set<() => void>();
/** 网址里写了 ?inactive=1 就从失去焦点的样子开始。不记到本机，刷新就恢复 */
let inactive = fromUrl("inactive", [{ value: "1" }]) !== undefined;

export function setInactive(value: boolean) {
  inactive = value;
  dropFromUrl("inactive");
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** 组件页里假装窗口没有焦点。样板页面不用它，看的是框里真的有没有焦点 */
export const useInactive = () => useSyncExternalStore(subscribe, () => inactive);
