import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import type { LayoutChangeEvent, LayoutRectangle, ScrollView, ScrollViewProps } from "react-native";
import { type SharedValue, useReducedMotion } from "react-native-reanimated";
import { useFollow } from "@ui/base-native/follow";
import type { Motion } from "@ui/base-native/motion";

export type TabStripOptions<Value extends string> = {
  /** 动效 */
  motion: Motion;
  /** 选中的那一项 */
  value: Value;
  /** 这一排能不能横向滚动。等分的不能 */
  scrolls: boolean;
};

export type TabStrip<Value extends string> = {
  /** 选中那一项的中间在哪里，给指示条用。还没量出来时是 -1，先不要画 */
  position: SharedValue<number>;
  /** 每一项写在自己的 onLayout 上 */
  measure: (value: Value, event: LayoutChangeEvent) => void;
  /** 横向滚动时展开到 ScrollView 上 */
  scroller: Pick<ScrollViewProps, "horizontal" | "onLayout" | "showsHorizontalScrollIndicator"> & {
    /** 滚动区的引用，用来把选中的一项滚到中间 */
    ref: RefObject<ComponentRef<typeof ScrollView> | null>;
  };
};

/** 一排标签：指示条跟着选中的走，能滚动时把选中的滚到中间。规格见 docs/mobile/behavior.md */
export function useTabStrip<Value extends string>({
  motion,
  value,
  scrolls,
}: TabStripOptions<Value>): TabStrip<Value> {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const [viewport, setViewport] = useState(0);
  const [layouts, setLayouts] = useState<Partial<Record<Value, LayoutRectangle>>>({});
  const layout = layouts[value];
  const center = layout && layout.x + layout.width / 2;
  const position = useFollow({ motion, to: center });

  // 选中的滚到中间，两边的都露出来。第一次直接放好
  const still = useReducedMotion();
  const placed = useRef(false);
  useEffect(() => {
    if (!scrolls || center === undefined || viewport === 0) return;
    ref.current?.scrollTo({
      x: Math.max(0, center - viewport / 2),
      animated: placed.current && !still,
    });
    placed.current = true;
  }, [scrolls, center, viewport, still]);

  return {
    position,
    // 先取出来：事件对象用完会被回收，更新函数可能晚一点才执行
    measure: (item, { nativeEvent }) => {
      const next = nativeEvent.layout;
      setLayouts((all) => ({ ...all, [item]: next }));
    },
    scroller: {
      ref,
      horizontal: true,
      showsHorizontalScrollIndicator: false,
      onLayout: ({ nativeEvent }) => setViewport(nativeEvent.layout.width),
    },
  };
}
