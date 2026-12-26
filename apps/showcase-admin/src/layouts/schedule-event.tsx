import { useRef } from "react";
import { CalendarEvent } from "@/components/ui/calendar-event";
import type { ScheduleCalendar, ScheduleItem } from "./schedule-item";
import { lookOf } from "./schedule-item";

/** 点了看详情，气泡贴着 anchor */
export type OpenEvent = (item: ScheduleItem, anchor: HTMLElement | null) => void;

/** 月历里一行、周视图里一块的日程 */
export function ScheduleEvent({
  item,
  calendars,
  type,
  time,
  onOpen,
}: {
  item: ScheduleItem;
  calendars: readonly ScheduleCalendar[];
  type?: "line" | "block";
  time?: string;
  onOpen: OpenEvent;
}) {
  const box = useRef<HTMLDivElement>(null);
  return (
    // 关掉对话框时按 data-event 找回来
    <div ref={box} data-event={item.id} className={type === "block" ? "size-full" : undefined}>
      <CalendarEvent
        {...lookOf(item, calendars)}
        type={type}
        time={time}
        onClick={() => onOpen(item, box.current)}
      />
    </div>
  );
}
