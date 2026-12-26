"use client";

import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * 能受控，也能不受控。不受控时，所在的表单重置后回到默认值，和原生的输入框一样：
 * 除了重置按钮，React 在 <form action={…}> 提交成功后也会重置表单
 */
export function useFieldValue<Value>(
  controlled: Value | undefined,
  initial: Value,
  /** 里面的任意一个原生控件，从它知道属于哪个表单 */
  control: RefObject<{ form: HTMLFormElement | null } | null>,
) {
  // 包一层对象，重置时总会重新渲染一次
  const [own, setOwn] = useState({ value: initial });
  // 默认值会变，例如提交后把填过的写回来，重置时要用最新的
  const latest = useRef(initial);
  useLayoutEffect(() => {
    latest.current = initial;
  });
  useEffect(() => {
    const reset = (event: Event) => {
      if (event.defaultPrevented || control.current?.form !== event.target) return;
      // 这时浏览器还没动里面的控件，等它重置完再盖上我们的值，不然系统选择器会停在第一项
      setTimeout(() => setOwn({ value: latest.current }));
    };
    document.addEventListener("reset", reset);
    return () => document.removeEventListener("reset", reset);
  }, [control]);
  const setValue = useCallback((value: Value) => setOwn({ value }), []);
  return [controlled === undefined ? own.value : controlled, setValue] as const;
}
