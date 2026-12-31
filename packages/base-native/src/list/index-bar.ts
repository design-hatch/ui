import { startTransition, useState } from "react";
import type { AccessibilityActionEvent, ViewProps } from "react-native";
import { type PanGesture, usePanGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { indexAt } from "./internal/index-at";

export type IndexBarOptions = {
  /** 从上到下的字母，一样高 */
  letters: readonly string[];
  /** 列表现在滚到了哪一组 */
  value?: string;
  /** 按到或者拖到另一个字母时调用，列表马上跳到那一组 */
  onValueChange?: (letter: string) => void;
  /** 手指换到另一个字母时调用，组件库在这里震一下。刚按下的那一个不算 */
  onTick?: () => void;
  /** 字母上下各留的空 */
  padding: number;
  /** 一开始就当作按着，用来告诉用户这里能拖 */
  defaultDragging?: boolean;
  /** 读屏念的名字，例如“字母索引” */
  label: string;
};

export type IndexBarState = {
  gesture: PanGesture;
  /** 展开到手势里面的那个 View 上，高度就是整条的高度；宽度由组件库定，不小于 48 */
  bar: ViewProps;
  dragging: boolean;
  /** 手指按着的字母，还没按过时是 value。放大的字母画它 */
  picked: string | undefined;
  /** 画成当前的字母：拖动时跟手指，平时跟 value */
  current: string | undefined;
};

/** 按住上下拖，列表跟着跳到那一组。规格见 docs/mobile/behavior.md */
export function useIndexBar({
  letters,
  value,
  onValueChange,
  onTick,
  padding,
  defaultDragging = false,
  label,
}: IndexBarOptions): IndexBarState {
  const count = letters.length;
  const [dragging, setDragging] = useState(defaultDragging);
  // 拖动时以手指为准，列表跟上来要一点时间
  const [picked, setPicked] = useState(value);

  const height = useSharedValue(0);
  const index = useSharedValue(-1);
  const pick = (next: number, moved: boolean) => {
    const letter = letters[next];
    if (letter === undefined) return;
    if (moved) onTick?.();
    setPicked(letter);
    setDragging(true);
    // 字母先跟上手指，使用方重新渲染整张列表的事往后放，不拖慢字母
    if (letter !== value) startTransition(() => onValueChange?.(letter));
  };
  // 和上面排在一起，免得松手时先闪回原来的字母
  const release = () => startTransition(() => setDragging(false));
  const follow = (y: number) => {
    "worklet";
    const next = indexAt(y, { height: height.get(), padding, count });
    const before = index.get();
    if (next === before) return;
    index.set(next);
    scheduleOnRN(pick, next, before >= 0);
  };
  const gesture = usePanGesture({
    enabled: count > 0,
    // 一按下就算，不等手指移动，也不让外面的滚动抢走
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      index.set(-1);
      follow(event.y);
    },
    onUpdate: (event) => {
      "worklet";
      follow(event.y);
    },
    onFinalize: () => {
      "worklet";
      scheduleOnRN(release);
    },
  });

  // 读屏上下轻扫，一次换一个字母
  const step = ({ nativeEvent }: AccessibilityActionEvent) => {
    const at = value === undefined ? -1 : letters.indexOf(value);
    const next = letters[at + (nativeEvent.actionName === "increment" ? 1 : -1)];
    if (next !== undefined) onValueChange?.(next);
  };

  return {
    gesture,
    bar: {
      collapsable: false,
      accessible: true,
      accessibilityRole: "adjustable",
      accessibilityLabel: label,
      accessibilityValue: { text: value },
      accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
      onAccessibilityAction: step,
      onLayout: (event) => height.set(event.nativeEvent.layout.height),
    },
    dragging,
    picked,
    current: dragging ? picked : value,
  };
}
