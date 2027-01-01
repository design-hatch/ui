/*
 * 列表里的条目横着划过不算点击，免得左滑、横向滚动时误点。
 *
 * 只给 pressable.ts 用，不对外；组件要用时给 usePressable 传 row。
 */

import { useRef, useState } from "react";
import type { GestureResponderEvent, PressableProps } from "react-native";
import { sweptSideways } from "./press-state";

/** 系统的 Pressable 只看手指有没有离开这一块，条目很宽，横着划过再松手还在里面，会当成点击 */
export function useSwept(onPress: (() => void) | undefined) {
  /** 画面用：一直留到下次按下，免得松手后按下的样子又闪一下 */
  const [swept, setSwept] = useState(false);
  /** 松手时看它。手指离开就清掉，下一次点击不能被上一次划过挡住 */
  const ignore = useRef(false);
  const from = useRef({ x: 0, y: 0 });
  const clear = () => {
    ignore.current = false;
  };
  const props = {
    onTouchStart: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      from.current = { x: pageX, y: pageY };
      clear();
      setSwept(false);
    },
    onTouchMove: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      if (ignore.current || !sweptSideways(pageX - from.current.x, pageY - from.current.y)) return;
      ignore.current = true;
      setSwept(true);
    },
    // 在 onPress 之后才来
    onTouchEnd: clear,
    onTouchCancel: clear,
    onPress:
      onPress &&
      (() => {
        if (!ignore.current) onPress();
      }),
  } satisfies PressableProps;
  return { swept, props };
}
