import { useLayoutEffect, useReducer, useRef } from "react";

/**
 * 点一下在开和关之间换，返回写在 onPress 上的函数。每点一下都算，连点也不会少。规格见 docs/mobile/behavior.md
 * @param on 现在画出来的是不是开
 * @param onToggle 收到要变成的那个。没有采纳时不用做什么，下一次仍从 on 算
 */
export function useToggle(on: boolean, onToggle: (next: boolean) => void): () => void {
  // 连点得比画面更新还快时，第二下看到的 on 还是旧的，所以按最后一次要变成的那个来算
  const latest = useRef(on);
  // 点了总要重新渲染一次：外面没有采纳时，下面才会改回 on
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  useLayoutEffect(() => {
    latest.current = on;
  });
  return () => {
    const next = !latest.current;
    latest.current = next;
    rerender();
    onToggle(next);
  };
}
