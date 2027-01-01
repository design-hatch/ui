import { cx } from "@ui/mobile/lib";
import { StatusIcon } from "@ui/mobile/status-icon";
import { Text } from "@ui/mobile/text";
import { TimelineItem } from "@ui/mobile/timeline";

// 这个应用里进度记录的一条：标题、说明、时间三行，用组件库的 TimelineItem 拼的

/** 过去的、最新的、出了问题的 */
export type TimelineState = "past" | "current" | "error";

export type TimelineEntryProps = {
  title: string;
  description?: string;
  /** 已经排好格式的时间，例如“12月23日 10:24” */
  time: string;
  state?: TimelineState;
};

/** 进度记录的一条 TimelineEntry：放进 Timeline。最新的一条圆点实心、标题加粗，出了问题的换成红色的状态图标 */
export function TimelineEntry({ title, description, time, state = "past" }: TimelineEntryProps) {
  return (
    <TimelineItem
      variant={state === "current" ? "solid" : "hollow"}
      leading={state === "error" ? <StatusIcon tone="error" size={16} /> : undefined}
    >
      <Text
        className={cx(
          "text-ui-lg",
          state === "current" && "font-ui-semibold",
          state === "error" ? "text-ui-error-text" : "text-ui-text-primary",
        )}
      >
        {title}
      </Text>
      {description !== undefined && (
        <Text className="text-ui-md text-ui-text-secondary">{description}</Text>
      )}
      <Text className="text-ui-xs text-ui-text-secondary">{time}</Text>
    </TimelineItem>
  );
}
