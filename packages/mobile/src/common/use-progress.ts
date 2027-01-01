import { useEffect } from "react";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import type { Motion } from "@ui/base-native/motion";

/**
 * 一件有进度的事进行到哪一步
 *
 * - `running`：进行中，进度跟着 value 走
 * - `success`：完成
 * - `error`：失败，停在原来的进度上
 */
export type ProgressState = "running" | "success" | "error";

export type Progress = {
  /** 0 到 100 的整数；完成时固定是 100 */
  percent: number;
  /** 跟着 percent 滑过去，用来画进度 */
  animated: SharedValue<number>;
};

export type ProgressOptions = {
  /** 动效 */
  motion: Motion;
  /** 0 到 100，超出的按两头算 */
  value: number;
  /** 进行到哪一步 */
  state: ProgressState;
};

/** 算出百分比，变化时滑过去；刚显示时直接停在当前进度上。进度条、环形进度、上传的一行都用它 */
export function useProgress({ motion: { move }, value, state }: ProgressOptions): Progress {
  const percent = state === "success" ? 100 : Math.round(Math.min(100, Math.max(0, value)));
  const animated = useSharedValue(percent);
  useEffect(() => {
    animated.set(move(percent));
  }, [percent, animated, move]);

  return {
    percent,
    animated,
  };
}
