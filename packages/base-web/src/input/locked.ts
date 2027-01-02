"use client";

import { type RefObject, useLayoutEffect, useState } from "react";

/**
 * 是不是放在 `<fieldset disabled>` 里。浏览器只管按钮和输入框，链接还是停得到、点得动，要自己看。
 * 按钮用不到它，样子用 CSS 的 `fieldset:disabled` 就能换
 */
export function useLocked(element: RefObject<HTMLElement | null>): boolean {
  const [locked, setLocked] = useState(false);

  useLayoutEffect(() => {
    const boxes: HTMLFieldSetElement[] = [];
    let box = element.current?.closest("fieldset");
    while (box) {
      boxes.push(box);
      box = box.parentElement?.closest("fieldset");
    }

    if (boxes.length === 0) return;
    const look = () => setLocked(boxes.some(({ disabled }) => disabled));
    look();

    const observer = new MutationObserver(look);
    for (const one of boxes)
      observer.observe(one, { attributes: true, attributeFilter: ["disabled"] });

    return () => observer.disconnect();
  }, [element]);

  return locked;
}
