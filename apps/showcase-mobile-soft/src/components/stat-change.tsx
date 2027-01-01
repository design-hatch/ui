import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from "@ui/mobile-soft/icons";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { Text } from "@ui/mobile-soft/text";
import { View } from "react-native";

// 这个应用里“和上一段时间比”的一行：箭头加一句话，放进组件库 Stat 的 footer

/** 上升、下降、持平 */
export type StatTrend = "up" | "down" | "flat";
export type StatTone = "success" | "error" | "neutral";

const TRENDS = {
  up: { icon: TrendingUpIcon, tone: "success" },
  down: { icon: TrendingDownIcon, tone: "error" },
  flat: { icon: MinusIcon, tone: "neutral" },
} as const;

const TONES: Record<StatTone, { text: string; icon: string }> = {
  success: { text: "text-soft-success-text", icon: "success-text" },
  error: { text: "text-soft-error-text", icon: "error-text" },
  neutral: { text: "text-soft-text-secondary", icon: "text-secondary" },
};

export type StatChangeProps = {
  trend: StatTrend;
  /** 和什么时候比、差多少，例如“比上周多 12%”。不能只靠箭头和颜色 */
  text: string;
  /** 涨是好是坏由业务决定。默认上升是绿色、下降是红色，反过来时用它改 */
  tone?: StatTone;
};

/** 对比的一行 StatChange */
export function StatChange({ trend, text, tone = TRENDS[trend].tone }: StatChangeProps) {
  const color = useColor(TONES[tone].icon);
  const Icon = TRENDS[trend].icon;
  return (
    <View className="flex-row items-center gap-1">
      <Icon size={16} color={color} />
      <Text className={cx("shrink text-soft-xs", TONES[tone].text)}>{text}</Text>
    </View>
  );
}
