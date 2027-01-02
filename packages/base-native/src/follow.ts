import { useEffect, useRef } from "react";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import type { Motion } from "./motion";

export type FollowOptions = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  /**
   * 要停在哪里，不小于 0，例如第几项、第几个点。负数是现在没有选中的，标记不画。
   * undefined 是还没量出来，先停在原处不动
   */
  to: number | undefined;
};

/**
 * 选中的标记跟着走：第一次、和原来没有选中时直接放好，之后换到别处才滑过去。
 * 返回现在的位置，滑动途中是小数，还没有位置时是 -1。规格见 docs/mobile/behavior.md
 */
export function useFollow({ motion: { move }, to }: FollowOptions): SharedValue<number> {
  const position = useSharedValue(to ?? -1);
  const previous = useRef(to ?? -1);

  useEffect(() => {
    if (to === undefined || previous.current === to) return;
    position.set(previous.current < 0 || to < 0 ? to : move(to));
    previous.current = to;
  }, [to, position, move]);

  return position;
}
