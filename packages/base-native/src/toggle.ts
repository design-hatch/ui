import { useLayoutEffect, useReducer, useRef } from "react";

/**
 * 点一下在开和关之间切换，连点几下就切换几次，不会漏。返回的函数写在 onPress 上。
 *
 * value 是现在的开关状态，由使用方保存；每点一下，用切换后的值调用 onToggle。
 * 使用方可以不改 value，这次点击就不生效，下次仍从 value 切换。规格见 docs/mobile/behavior.md
 */
export function useToggle(value: boolean, onToggle: (next: boolean) => void): () => void {
  // 最新的开关状态，点击时按它取反。不直接用 !value：连点很快时，第二下点下去画面还没更新，
  // value 还是旧的，两下会算出同一个结果，等于少切换一次
  const latest = useRef(value);

  // 每次渲染后和 value 对齐。使用方没有改 value 时，latest 也在这里退回去
  useLayoutEffect(() => {
    latest.current = value;
  });

  // 使用方没有改 value 时不会引起渲染，上面的对齐就不会执行，所以每次点击都主动渲染一次
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  return () => {
    const next = !latest.current;
    // 马上记下来，紧接着的下一次点击才能接着切换
    latest.current = next;
    rerender();
    onToggle(next);
  };
}
