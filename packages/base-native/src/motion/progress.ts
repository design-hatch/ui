import { useEffect } from "react";
import type { AccessibilityProps } from "react-native";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import type { Motion } from "./motion";

/** 进行中、完成、失败。失败时停在原来的进度上 */
export type ProgressState = "running" | "success" | "error";

export type Progress = {
  /** 0 到 100 的整数；完成时固定是 100 */
  percent: number;
  /** 跟着 percent 滑过去，用来画进度 */
  animated: SharedValue<number>;
  /** 读屏念的内容：进行中念百分比，有结果以后念结果 */
  accessibility: AccessibilityProps;
};

export type ProgressOptions = {
  /** 所在组件库的那一份动效 */
  motion: Motion;
  /** 0 到 100，超出的按两头算 */
  value: number;
  state: ProgressState;
  /** 读屏念的名字 */
  label: string;
  /** 完成或失败以后念的结果 */
  result: string;
};

/** 算出百分比，变化时滑过去；刚显示时直接停在当前进度上。进度条、环形进度、上传的一行都用它 */
export function useProgress({
  motion: { move },
  value,
  state,
  label,
  result,
}: ProgressOptions): Progress {
  const percent = state === "success" ? 100 : Math.round(Math.min(100, Math.max(0, value)));
  const animated = useSharedValue(percent);
  useEffect(() => {
    animated.set(move(percent));
  }, [percent, animated, move]);

  return {
    percent,
    animated,
    accessibility: {
      accessible: true,
      accessibilityRole: "progressbar",
      accessibilityLabel: label,
      accessibilityValue:
        state === "running" ? { min: 0, max: 100, now: percent } : { text: result },
      // 只在有结果时主动念一次，百分比一直在变，不逐个念
      accessibilityLiveRegion: state === "running" ? "none" : "polite",
    },
  };
}
