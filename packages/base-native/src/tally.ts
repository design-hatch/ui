import { useSyncExternalStore } from "react";

// 验证打包用的共用状态：整个应用只有一份基础库时，每个组件库记的数都在同一处。阶段 2 换成真的弹层排队

/** 每加载一份基础库就有一个新的编号，编号不同就是装了两份 */
export const instanceId = Math.random().toString(36).slice(2, 8);

let counts: Readonly<Record<string, number>> = {};
const listeners = new Set<() => void>();

export function addTally(name: string) {
  counts = { ...counts, [name]: (counts[name] ?? 0) + 1 };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 各处记的次数，键是记的人 */
export function useTally(): Readonly<Record<string, number>> {
  return useSyncExternalStore(subscribe, () => counts);
}
