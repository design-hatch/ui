import type { AccessibilityActionEvent, ViewProps } from "react-native";
import { steppedRating } from "./internal/rating-value";

export type RatingOptions = {
  /** 0 是还没打分 */
  value: number;
  onValueChange?: (value: number) => void;
  /** 一共几颗星 */
  max: number;
  /** 读屏念的名字 */
  label: string;
  /** 读屏念的当前值，例如“3 星”“未评分” */
  text: string;
};

/**
 * 一排星星读屏当成一个，上下滑动调整。返回值展开到包住它们的 View 上，里面的每一颗读屏不单独停。
 * 规格见 docs/mobile/behavior.md
 */
export function ratingAccessibility({
  value,
  onValueChange,
  max,
  label,
  text,
}: RatingOptions): ViewProps {
  return {
    accessible: true,
    accessibilityRole: "adjustable",
    accessibilityLabel: label,
    accessibilityValue: { min: 0, max, now: value, text },
    accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
    onAccessibilityAction: ({ nativeEvent }: AccessibilityActionEvent) => {
      const next = steppedRating(value, nativeEvent.actionName === "increment" ? 1 : -1, max);
      if (next !== undefined) onValueChange?.(next);
    },
  };
}
