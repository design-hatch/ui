import { Children, isValidElement, type ReactNode } from "react";
import { View } from "react-native";
import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { Text } from "../common/text";

/** 和上一段时间比：没有对比、上升、下降、持平 */
export type StatTrend = "none" | "up" | "down" | "flat";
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

export type StatProps = {
  /** 这个数是什么，例如“浏览” */
  label: string;
  /** 已经排好格式的数，例如“1,284” */
  value: string;
  unit?: string;
  /** 只用来排布 */
  className?: string;
} & (
  | { trend?: "none"; change?: undefined; tone?: undefined }
  | {
      trend: Exclude<StatTrend, "none">;
      /** 和什么时候比、差多少，例如“比上周多 12%”。不能只靠箭头和颜色 */
      change: string;
      /** 涨是好是坏由业务决定。默认上升是绿色、下降是红色，反过来时用它改 */
      tone?: StatTone;
    }
);

/** 统计数值 Stat：一个数和它的名称，可以带上和之前的对比。几个并排时放进 StatGroup */
export function Stat({ label, value, unit, trend = "none", change, tone, className }: StatProps) {
  return (
    <View
      accessible
      accessibilityLabel={[label, `${value}${unit ?? ""}`, change].filter(Boolean).join("，")}
      className={cx("items-center", className)}
    >
      <View className="flex-row items-end gap-1">
        <Text className="shrink text-center text-soft-2xl font-soft-bold leading-6 text-soft-text-primary">
          {value}
        </Text>
        {unit && <Text className="text-soft-sm text-soft-text-secondary">{unit}</Text>}
      </View>
      <Text className="text-center text-soft-xs text-soft-text-secondary">{label}</Text>
      {trend !== "none" && change && (
        <Change trend={trend} tone={tone ?? TRENDS[trend].tone} text={change} />
      )}
    </View>
  );
}

function Change({
  trend,
  tone,
  text,
}: {
  trend: keyof typeof TRENDS;
  tone: StatTone;
  text: string;
}) {
  const color = useColor(TONES[tone].icon);
  const Icon = TRENDS[trend].icon;
  return (
    <View className="flex-row items-center gap-1">
      <Icon size={16} color={color} />
      <Text className={cx("shrink text-soft-xs", TONES[tone].text)}>{text}</Text>
    </View>
  );
}

/** 统计组 StatGroup：几个 Stat 合成一张卡片，平分宽度 */
export function StatGroup({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <View
      className={cx(
        "flex-row rounded-soft-2xl bg-soft-bg-surface px-2 py-3.5 shadow-soft-sm",
        className,
      )}
    >
      {Children.toArray(children).map((item, index) => (
        <View key={isValidElement(item) ? item.key : index} className="flex-1">
          {item}
        </View>
      ))}
    </View>
  );
}
