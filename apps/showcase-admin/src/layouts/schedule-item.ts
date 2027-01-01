import type { EventBlockProps } from "@ui/admin/event-block";
import type { Span } from "./schedule-time.ts";

/** 一个日历。颜色只用来区分日历，不表示状态 */
export type ScheduleCalendar = {
  id: string;
  name: string;
  tone: NonNullable<EventBlockProps["tone"]>;
  /** 我自己的，还是团队共用的 */
  owner: "me" | "team";
};

export type ScheduleItem = Span & {
  id: string;
  title: string;
  /** 在哪个日历里，值是 ScheduleCalendar 的 id */
  calendar: string;
  location?: string;
  note?: string;
};

/** 对话框里能填的几项 */
export type ScheduleBrief = Omit<ScheduleItem, "id">;

/** EventBlock 要的几样 */
export const lookOf = (item: ScheduleItem, calendars: readonly ScheduleCalendar[]) => {
  const own = calendars.find(({ id }) => id === item.calendar);
  return { title: item.title, children: item.location, tone: own?.tone, toneLabel: own?.name };
};
