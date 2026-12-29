import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { createStore, type Store } from "./store";

export type Kept = Map<string, Store<unknown>>;

/** 后退回来的一屏用离开时的那一份，由外面按历史记录给。没有时就和 useState 一样 */
export const KeptContext = createContext<Kept | null>(null);

/**
 * 和 useState 一样用，但离开这一屏以后还在，后退回来还是原样：搜索词、筛选、选中的。
 * 接口的结果回来时人已经走了，也照样记得住。同一屏里名字不能重复
 */
export function useKept<T>(name: string, initial: T | (() => T)) {
  const shared = useContext(KeptContext);
  const [store] = useState(() => {
    const before = shared?.get(name);
    if (before) return before as Store<T>;
    const next = createStore(typeof initial === "function" ? (initial as () => T)() : initial);
    shared?.set(name, next as Store<unknown>);
    return next;
  });
  const value = useSyncExternalStore(store.subscribe, store.get, store.get);
  const [set] = useState(() => (next: T | ((now: T) => T)) => {
    store.set(typeof next === "function" ? (next as (now: T) => T)(store.get()) : next);
  });
  return [value, set] as const;
}
