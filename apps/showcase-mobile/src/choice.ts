import { useSyncExternalStore } from "react";

/** 入口页里选的一项，几页共用。只记到退出应用为止，重启后回到 initial */
export function createChoice<Value extends string>(initial: Value) {
  let choice = initial;
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return {
    use: () => useSyncExternalStore(subscribe, () => choice),
    set: (next: Value) => {
      choice = next;
      listeners.forEach((listener) => listener());
    },
  };
}
