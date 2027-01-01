import { Children, isValidElement, type ReactNode } from "react";
import { View } from "react-native";
import { Environment } from "../common/environment";
import { cx } from "../common/lib";
import { Text } from "../common/text";

export type StatProps = {
  /** 这个数是什么 */
  label: string;
  /** 已经排好格式的数，例如“1,284”。传文字用默认的字样，传节点原样放 */
  value: ReactNode;
  /** 数后面的单位，字小一号，例如“公里” */
  unit?: string;
  /** 名称下面再放一行，例如和之前比变了多少，样子由应用自己定 */
  footer?: ReactNode;
  /** 只用来排布 */
  className?: string;
};

/** 统计数值 Stat：一个数和它的名称，下面可以再放一行。几个并排时放进 StatGroup */
export function Stat({ label, value, unit, footer, className }: StatProps) {
  return (
    <View className={cx("items-center", className)}>
      <View className="flex-row items-end gap-1">
        {typeof value === "string" ? (
          <Text className="shrink text-center text-soft-2xl font-soft-bold leading-6 text-soft-text-primary">
            {value}
          </Text>
        ) : (
          value
        )}
        {unit && <Text className="text-soft-sm text-soft-text-secondary">{unit}</Text>}
      </View>
      <Text className="text-center text-soft-xs text-soft-text-secondary">{label}</Text>
      {footer}
    </View>
  );
}

export type StatGroupProps = {
  /** 只用来排布，例如 mx-4 */
  className?: string;
  /** 几个 Stat，平分宽度 */
  children: ReactNode;
};

/** 统计组 StatGroup：几个 Stat 合成一张卡片，平分宽度 */
export function StatGroup({ className, children }: StatGroupProps) {
  return (
    <View
      className={cx(
        "flex-row rounded-soft-2xl bg-soft-bg-surface px-2 py-3.5 shadow-soft-sm",
        className,
      )}
    >
      {/* 卡片是白的，里面放的组件据此适应 */}
      <Environment surface="surface">
        {Children.toArray(children).map((item, index) => (
          <View key={isValidElement(item) ? item.key : index} className="flex-1">
            {item}
          </View>
        ))}
      </Environment>
    </View>
  );
}
