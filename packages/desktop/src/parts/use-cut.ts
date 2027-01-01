"use client";

import { type RefObject, useEffect, useState } from "react";

/** 一行文字放不放得下，放不下才要用提示写出全文。平时就量好：等鼠标停上去再量，提示已经错过了 */
export function useCut(
  text: RefObject<HTMLElement | null>,
  /** 写的是什么，换了就重新量 */
  label: string,
  /** 鼠标停上去以后还要让出多宽，例如这时才出现的按钮 */
  less = 0,
) {
  const [cut, setCut] = useState(false);
  useEffect(() => {
    const element = text.current;
    if (!element) return;
    const range = document.createRange();
    range.selectNodeContents(element);
    // 差不到半个像素是量出来的零头，不算
    const look = () =>
      setCut(
        range.getBoundingClientRect().width > element.getBoundingClientRect().width - less + 0.5,
      );
    look();
    const observer = new ResizeObserver(look);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, label, less]);
  return cut;
}
