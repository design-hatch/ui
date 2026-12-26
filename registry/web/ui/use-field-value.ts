"use client";

import { type RefObject, useCallback, useEffect, useState } from "react";

/**
 * 能受控，也能不受控。不受控时，所在的表单重置后回到最初的值，和原生的输入框一样：
 * 除了重置按钮，React 在 <form action={…}> 提交成功后也会重置表单
 */
export function useFieldValue<Value>(
  controlled: Value | undefined,
  initial: Value,
  /** 表单里的任意一个元素 */
  element: RefObject<Element | null>,
) {
  // 包一层对象，重置时总会重新渲染一次
  const [own, setOwn] = useState({ value: initial });
  // 只认第一次的
  const [first] = useState(initial);
  useEffect(() => {
    const reset = (event: Event) => {
      if (event.defaultPrevented || !element.current) return;
      if (!(event.target as Element).contains(element.current)) return;
      // 这时浏览器还没动里面的控件，等它重置完再盖上我们的值，不然系统选择器会停在第一项
      setTimeout(() => setOwn({ value: first }));
    };
    document.addEventListener("reset", reset);
    return () => document.removeEventListener("reset", reset);
  }, [element, first]);
  const setValue = useCallback((value: Value) => setOwn({ value }), []);
  return [controlled === undefined ? own.value : controlled, setValue] as const;
}
