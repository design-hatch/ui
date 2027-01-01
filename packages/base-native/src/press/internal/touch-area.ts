/*
 * 量控件画出来多高，算出点按区域要往外补多少才到 48。
 *
 * 按压和输入共用，不对外。
 */

import { useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { touchSlop } from "./press-state";

/** 量画出来的实际高度，返回还差多少到 48；够高时是 undefined。measure 写在 onLayout 上 */
export function useTouchArea() {
  // 存补多少，不存高度：够高的内容再变高变矮，不用重新渲染
  const [slop, setSlop] = useState(() => touchSlop());
  const [measure] = useState(() => ({ nativeEvent }: LayoutChangeEvent) => {
    setSlop(touchSlop(nativeEvent.layout.height));
  });
  return { slop, measure };
}
