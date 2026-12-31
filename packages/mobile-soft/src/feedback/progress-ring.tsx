import { View } from "react-native";
import Animated, { useAnimatedProps } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { cx, type IconComponent, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { type ProgressState, useProgress } from "@ui/base-native/progress";
import { StatusIcon } from "./status-icon";
import { Text } from "../common/text";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SIZES = {
  64: { text: "text-soft-sm", status: 28 },
  44: { text: "text-soft-xs", status: 20 },
  36: { text: "text-soft-2xs", status: 16 },
} as const;

const COLORS: Record<ProgressState, string> = {
  running: "border-selected",
  success: "success-solid",
  error: "error-solid",
};

export type ProgressRingProps = {
  /** 读屏念的说明，例如“正在上传” */
  label: string;
  /** 0 到 100 */
  value: number;
  state?: ProgressState;
  /** 44 和 36 用在图片格子里 */
  size?: keyof typeof SIZES;
  /** 进行中时代替中间的百分比，例如还在排队时的省略号 */
  icon?: IconComponent;
  /** 完成或失败时读屏念的结果，例如“上传失败” */
  result?: string;
  className?: string;
};

/** 环形进度 ProgressRing：放在图片、文件这类内容上，没有地方写说明时用 */
export function ProgressRing({
  label,
  value,
  state = "running",
  size = 64,
  icon: Icon,
  result = state === "error" ? "失败" : "已完成",
  className,
}: ProgressRingProps) {
  const { percent, animated, accessibility } = useProgress({
    motion,
    value,
    state,
    label,
    result,
  });
  const track = useColor("border-default");
  const fill = useColor(COLORS[state]);
  const iconColor = useColor("text-secondary");

  // 环宽是直径的 8%；从正上方顺时针画一整圈，再用虚线截出进度
  const width = size * 0.08;
  const radius = (size - width) / 2;
  const length = 2 * Math.PI * radius;
  const circle = `M${size / 2} ${width / 2}a${radius} ${radius} 0 1 1 0 ${radius * 2} ${radius} ${radius} 0 1 1 0 ${-radius * 2}`;
  const sweep = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - animated.get() / 100),
  }));

  return (
    <View
      {...accessibility}
      style={{ width: size, height: size }}
      className={cx("items-center justify-center", className)}
    >
      <View className="absolute inset-0">
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Path d={circle} fill="none" stroke={track} strokeWidth={width} />
          <AnimatedPath
            d={circle}
            fill="none"
            stroke={fill}
            strokeWidth={width}
            strokeDasharray={[length, length]}
            animatedProps={sweep}
          />
        </Svg>
      </View>
      {state !== "running" ? (
        <StatusIcon tone={state} size={SIZES[size].status} />
      ) : Icon ? (
        <Icon size={size / 2} color={iconColor} />
      ) : (
        <Text className={cx("font-soft-semibold text-soft-text-primary", SIZES[size].text)}>
          {percent}%
        </Text>
      )}
    </View>
  );
}
