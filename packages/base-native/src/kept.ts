import { useState } from "react";

/**
 * 正在离开的那一段时间里沿用最后一次打开时的内容：使用方关闭时常会同时清掉数据，不留着会闪成空的。
 * Overlay 自己已经留着，不用再写；给原位展开、原位更换这类不经过 Overlay 的用。
 * value 直接传参数里收到的那个，不要传这次渲染里新建的对象，不然会一直重新渲染
 */
export function useKept<Value>(open: boolean, value: Value): Value {
  // 包一层：value 可能是函数，直接交给 useState 会被当成更新函数调用
  const [kept, setKept] = useState({ value });

  if (open && kept.value !== value) {
    setKept({ value });
    return value;
  }

  return kept.value;
}
