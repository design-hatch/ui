import { flushSync } from "react-dom";

/**
 * 换一列、换一天时，那一张是重新画的，原来在它上面的焦点会丢。change 改完以后把焦点放回去：
 * box 找到这一张，inside 是里面能停住的那个
 */
export function followFocus(box: string, inside: string, change: () => void) {
  const held = document.activeElement?.closest(box) != null;
  flushSync(change);
  if (held && document.activeElement === document.body)
    document.querySelector<HTMLElement>(`${box} ${inside}`)?.focus({ preventScroll: true });
}
