import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { type ProgressState, useProgress } from "@ui/base-native/progress";
import { StatusIcon } from "./status-icon";
import { Text } from "../common/text";

const FILLS: Record<ProgressState, string> = {
  running: "bg-soft-border-selected",
  success: "bg-soft-success-solid",
  error: "bg-soft-error-solid",
};

export type ProgressBarProps = {
  /** 左边的说明，例如“正在上传 3 个文件” */
  label: string;
  /** 0 到 100 */
  value: number;
  state?: ProgressState;
  /** 完成或失败时右边的文字，写具体结果，例如“上传失败” */
  result?: string;
  /** 进行中右边的文字，默认是百分比。数得出来的写数量，例如“约 35 箱” */
  detail?: string;
  /** 只用来排布，例如 flex-1 */
  className?: string;
};

/** 进度条 ProgressBar：知道进度时用，不知道时用加载。超过 10 秒的任务要用它显示百分比 */
export function ProgressBar({
  label,
  value,
  state = "running",
  result = state === "error" ? "失败" : "已完成",
  detail,
  className,
}: ProgressBarProps) {
  const { percent, animated, accessibility } = useProgress({
    motion,
    value,
    state,
    label,
    result,
  });
  // 填充和轨道一样长，往左移出去没完成的部分，这样右端一直是圆的
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: `${animated.get() - 100}%` }],
  }));

  return (
    <View {...accessibility} className={cx("gap-2", className)}>
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 text-soft-sm text-soft-text-primary">{label}</Text>
        {state === "running" ? (
          <Text className="text-soft-sm text-soft-text-secondary">{detail ?? `${percent}%`}</Text>
        ) : (
          <>
            <StatusIcon tone={state} size={16} />
            <Text
              className={cx(
                "text-soft-sm",
                state === "success" ? "text-soft-success-text" : "text-soft-error-text",
              )}
            >
              {result}
            </Text>
          </>
        )}
      </View>
      <View className="h-1.5 overflow-hidden rounded-soft-full bg-soft-border-default">
        <Animated.View style={[{ height: "100%" }, slide]}>
          <View
            className={cx("flex-1 rounded-soft-full transition-colors duration-100", FILLS[state])}
          />
        </Animated.View>
      </View>
    </View>
  );
}
