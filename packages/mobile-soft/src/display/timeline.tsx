import { Children, createContext, isValidElement, type ReactNode, useContext } from "react";
import { View } from "react-native";
import { cx } from "../common/lib";
import { StatusIcon } from "../feedback/status-icon";
import { Text } from "../common/text";

/** 是不是最后一项：最后一项下面没有连线 */
const Last = createContext(false);

/** 时间线 Timeline：按时间倒序，最新的在最上面 */
export function Timeline({ className, children }: { className?: string; children: ReactNode }) {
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

/** 过去的、最新的、出了问题的 */
export type TimelineState = "past" | "current" | "error";

export type TimelineItemProps = {
  title: string;
  description?: string;
  /** 已经排好格式的时间，例如“12月23日 10:24” */
  time: string;
  state?: TimelineState;
};

/** 时间线项 TimelineItem：放进 Timeline */
export function TimelineItem({ title, description, time, state = "past" }: TimelineItemProps) {
  const last = useContext(Last);
  return (
    <View
      accessible
      accessibilityLabel={[state === "error" && "异常", title, description, time]
        .filter(Boolean)
        .join("，")}
      className={cx("flex-row gap-3", last ? "min-h-17" : "min-h-21")}
    >
      <View className="w-4 items-center gap-1 pt-1.5">
        {state === "error" ? (
          <StatusIcon tone="error" size={16} />
        ) : (
          <View
            className={cx(
              "h-3 w-3 rounded-soft-full",
              state === "current"
                ? "bg-soft-border-selected"
                : "border-2 border-soft-border-strong bg-soft-bg-surface",
            )}
          />
        )}
        {!last && <View className="w-0.5 flex-1 bg-soft-border-default" />}
      </View>
      {/* 文字换行时跟着长高，和下一项之间照样留空 */}
      <View className={cx("flex-1", !last && "pb-5")}>
        <Text
          className={cx(
            "text-soft-lg",
            state === "current" && "font-soft-semibold",
            state === "error" ? "text-soft-error-text" : "text-soft-text-primary",
          )}
        >
          {title}
        </Text>
        {description !== undefined && (
          <Text className="text-soft-md text-soft-text-secondary">{description}</Text>
        )}
        <Text className="text-soft-xs text-soft-text-secondary">{time}</Text>
      </View>
    </View>
  );
}
