import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { cx } from "../common/lib";
import { motion } from "../common/motion";
import { type ProgressState, useProgress } from "@ui/base-native/progress";
import { StatusIcon } from "./status-icon";
import { Text } from "../common/text";

const FILLS: Record<ProgressState, string> = {
  running: "bg-ui-border-selected",
  success: "bg-ui-success-solid",
  error: "bg-ui-error-solid",
};

export type ProgressBarProps = {
  /** 左边的说明，例如“正在上传 3 个文件” */
  label: string;
  /** 0 到 100 */
  value: number;
  /** 进行到哪一步，决定颜色和右边写什么。默认 running */
  state?: ProgressState;
  /** 完成或失败时右边的文字，写具体结果，例如“上传失败” */
  result?: string;
  /** 进行中右边的文字，默认是百分比。数得出来的写数量，例如“第 3 个，共 8 个” */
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
  const { percent, animated } = useProgress({
    motion,
    value,
    state,
  });
  // 填充和轨道一样长，往左移出去没完成的部分，这样右端一直是圆的
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: `${animated.get() - 100}%` }],
  }));

  return (
    <View className={cx("gap-2", className)}>
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 text-ui-sm text-ui-text-primary">{label}</Text>
        {state === "running" ? (
          <Text className="text-ui-sm text-ui-text-secondary">{detail ?? `${percent}%`}</Text>
        ) : (
          <>
            <StatusIcon tone={state} size={16} />
            <Text
              className={cx(
                "text-ui-sm",
                state === "success" ? "text-ui-success-text" : "text-ui-error-text",
              )}
            >
              {result}
            </Text>
          </>
        )}
      </View>
      <View className="h-1.5 overflow-hidden rounded-ui-full bg-ui-border-default">
        <Animated.View style={[{ height: "100%" }, slide]}>
          <View
            className={cx("flex-1 rounded-ui-full transition-colors duration-100", FILLS[state])}
          />
        </Animated.View>
      </View>
    </View>
  );
}
