import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * 组件没了以后做一次：写到一半换了屏，输入框被直接拿掉，不会来失去焦点。
 * 严格模式会假装拿掉一次又放回来，所以等一下，真的没了才做
 */
export function useOnLeave(run: () => void) {
  const latest = useRef(run);
  useLayoutEffect(() => {
    latest.current = run;
  });
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      queueMicrotask(() => {
        if (!here.current) latest.current();
      });
    };
  }, []);
}
