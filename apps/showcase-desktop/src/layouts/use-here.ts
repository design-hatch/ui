import { useEffect, useRef } from "react";

/**
 * 这一页还开着没有。等接口的时候人可能已经去了别的页面：结果回来不能再跳页，
 * 原来写在页面上的话也没人看得到了，要改用轻提示
 */
export function useHere() {
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  return here;
}
