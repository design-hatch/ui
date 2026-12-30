import { useEffect } from "react";
import type { AccessibilityProps } from "react-native";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import { move } from "@/components/ui/motion";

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

/** 进度条和环形进度共用：算出百分比，变化时滑过去；刚显示时直接停在当前进度上 */
export function useProgress({
  value,
  state,
  label,
  result,
}: {
  value: number;
  state: ProgressState;
  label: string;
  result: string;
}): Progress {
  const percent = state === "success" ? 100 : Math.round(Math.min(100, Math.max(0, value)));
  const animated = useSharedValue(percent);
  useEffect(() => {
    animated.set(move(percent));
  }, [percent, animated]);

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
