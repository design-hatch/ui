/** 改过的每一步。tag 一样的连着几次算一步，例如在“X”里打了三个数字 */
export type History<Value> = {
  past: readonly Value[];
  now: Value;
  future: readonly Value[];
  tag?: string;
};

/** 最多退回这么多步 */
const MOST = 100;

export const startHistory = <Value>(now: Value): History<Value> => ({ past: [], now, future: [] });

export function record<Value>(history: History<Value>, next: Value, tag?: string): History<Value> {
  if (Object.is(next, history.now)) return history;
  const { past, now } = history;
  if (tag !== undefined && tag === history.tag) return { past, now: next, future: [], tag };
  return { past: [...past, now].slice(-MOST), now: next, future: [], tag };
}

/** 这一步到此为止，之后同样的改动另算一步 */
export const settle = <Value>(history: History<Value>): History<Value> =>
  history.tag === undefined ? history : { ...history, tag: undefined };

export function undo<Value>({ past, now, future }: History<Value>): History<Value> {
  const last = past.at(-1);
  if (last === undefined) return { past, now, future };
  return { past: past.slice(0, -1), now: last, future: [now, ...future] };
}

export function redo<Value>({ past, now, future }: History<Value>): History<Value> {
  const [next, ...rest] = future;
  if (next === undefined) return { past, now, future };
  return { past: [...past, now], now: next, future: rest };
}
