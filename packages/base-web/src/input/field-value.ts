"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useInsertionEffect,
  useRef,
  useState,
} from "react";

/**
 * 能受控，也能不受控。不受控时，所在的表单重置后回到默认值，和原生的输入框一样：
 * 除了重置按钮，React 在 <form action={…}> 提交成功后也会重置表单
 */
export function useFieldValue<Value>(
  controlled: Value | undefined,
  initial: Value,
  /** 里面的任意一个原生控件，从它知道属于哪个表单 */
  control: RefObject<{
    /** 所属的表单，原生控件自己就有 */
    form: HTMLFormElement | null;
  } | null>,
  /**
   * 把里面原生控件的默认值换成 value，单选、复选用 defaultChecked，系统选择器用 defaultSelected。
   * 不换的话浏览器会重置成最早的默认值，我们的值没变时 React 不会去改回来，看到的和交上去的就不一样。
   * 文本框不用写，它的默认值 React 会跟着换
   */
  setDefault?: (value: Value) => void,
) {
  const [own, setOwn] = useState({ value: initial });

  // 默认值会变，例如提交后把填过的写回来，重置时要用最新的。
  // React 换完页面上的内容就重置表单，比 useLayoutEffect 早
  const latest = useRef({ controlled, initial, setDefault });
  useInsertionEffect(() => {
    latest.current = { controlled, initial, setDefault };
  });

  useEffect(() => {
    const reset = (event: Event) => {
      if (event.defaultPrevented || control.current?.form !== event.target) return;
      const now = latest.current;
      now.setDefault?.(now.controlled === undefined ? now.initial : now.controlled);

      // 这时浏览器还没动里面的控件，等它重置完再换成我们的值
      setTimeout(() => setOwn({ value: latest.current.initial }));
    };

    document.addEventListener("reset", reset);
    return () => document.removeEventListener("reset", reset);
  }, [control]);

  const setValue = useCallback((value: Value) => setOwn({ value }), []);

  return [controlled === undefined ? own.value : controlled, setValue] as const;
}
