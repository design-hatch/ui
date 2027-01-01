import { Children, createContext, isValidElement, type ReactNode, useContext } from "react";
import { View } from "react-native";
import { cx } from "../common/lib";
import { Text } from "../common/text";

/** 是不是最后一项：最后一项下面没有连线 */
const Last = createContext(false);

export type TimelineProps = {
  /** 只用来排布，例如 px-4 */
  className?: string;
  /** 几个 TimelineItem，从上往下排 */
  children: ReactNode;
};

/** 时间线 Timeline：从上往下排的几步，左边一条线串起来。按时间排时最新的在最上面 */
export function Timeline({ className, children }: TimelineProps) {
  const items = Children.toArray(children);
  return (
    <View className={className}>
      {items.map((item, index) => (
        <Last key={isValidElement(item) ? item.key : index} value={index === items.length - 1}>
          {item}
        </Last>
      ))}
    </View>
  );
}

export type TimelineItemProps = {
  /**
   * 圆点的样子，默认 hollow
   *
   * - `hollow`：空心的，普通的一步
   * - `solid`：品牌色实心，用来标出当前的一步
   */
  variant?: "hollow" | "solid";
  /** 代替圆点的东西，宽高 16 以内，例如 16 的 StatusIcon */
  leading?: ReactNode;
  /** 这一步的内容，从上往下排。传文字用默认的字样，传节点原样放 */
  children: ReactNode;
};

/** 时间线项 TimelineItem：放进 Timeline。只管左边的圆点和连线，右边放什么由应用定 */
export function TimelineItem({ variant = "hollow", leading, children }: TimelineItemProps) {
  const last = useContext(Last);
  return (
    <View className={cx("flex-row gap-3", last ? "min-h-17" : "min-h-21")}>
      <View className="w-4 items-center gap-1 pt-1.5">
        {leading ?? (
          <View
            className={cx(
              "h-3 w-3 rounded-soft-full",
              variant === "solid"
                ? "bg-soft-border-selected"
                : "border-2 border-soft-border-strong bg-soft-bg-surface",
            )}
          />
        )}
        {!last && <View className="w-0.5 flex-1 bg-soft-border-default" />}
      </View>
      {/* 文字换行时跟着长高，和下一项之间照样留空 */}
      <View className={cx("flex-1", !last && "pb-5")}>
        {typeof children === "string" ? (
          <Text className="text-soft-lg text-soft-text-primary">{children}</Text>
        ) : (
          children
        )}
      </View>
    </View>
  );
}
