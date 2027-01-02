import { useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

export type Scrolled = {
  /** 内容往上滚过的距离超过 after 没有，一般传给 TopBar 的 scrolled */
  scrolled: boolean;
  /** 写在滚动区的 onScroll 上 */
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /**
   * 把 scrolled 改回 false，不会滚动内容。滚动区换成新的一个时调用：
   * 新的从顶上开始，但不会触发 onScroll
   */
  reset: () => void;
};

/**
 * 内容滚过一段没有，用来换顶部栏的样子。after 是滚过多少才算，默认 0，一滚就算。
 * 页面用 Page 拼的不用写，它自己会告诉 TopBar。规格见 docs/mobile/behavior.md
 */
export function useScrolled(after = 0): Scrolled {
  const [scrolled, setScrolled] = useState(false);

  return {
    scrolled,
    onScroll: ({ nativeEvent }) => setScrolled(nativeEvent.contentOffset.y > after),
    reset: () => setScrolled(false),
  };
}
