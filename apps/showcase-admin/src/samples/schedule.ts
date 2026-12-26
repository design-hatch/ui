import type { ScheduleCalendar, ScheduleItem } from "../layouts/schedule-item";

export const CALENDARS: readonly ScheduleCalendar[] = [
  { id: "meeting", name: "团队会议", tone: 1, owner: "team" },
  { id: "plan", name: "我的计划", tone: 4, owner: "me" },
  { id: "visit", name: "来访和出差", tone: 2, owner: "me" },
  { id: "event", name: "培训和活动", tone: 3, owner: "team" },
];

/** 12 月的某一天，几点到几点 */
const on = (
  date: number,
  from: string,
  to: string,
  title: string,
  calendar: string,
  location?: string,
): ScheduleItem => {
  const day = `2026-12-${String(date).padStart(2, "0")}`;
  return {
    id: `${date}-${from}`,
    title,
    calendar,
    start: `${day} ${from}`,
    end: `${day} ${to}`,
    ...(location && { location }),
  };
};
const weekly = (date: number) => on(date, "10:00", "11:30", "产品周会", "meeting", "三楼会议室");

export const SCHEDULE: readonly ScheduleItem[] = [
  weekly(2),
  on(4, "14:00", "15:00", "方案评审", "event", "二楼会议室"),
  on(8, "09:30", "10:30", "部门例会", "meeting", "三楼会议室"),
  on(8, "16:00", "17:00", "供应商沟通", "visit", "线上会议"),
  weekly(9),
  on(11, "20:00", "21:30", "发布上线", "plan"),
  {
    id: "trip",
    title: "出差上海",
    calendar: "visit",
    start: "2026-12-15",
    end: "2026-12-17",
    location: "上海",
    note: "15 日上午出发，17 日晚上返回。",
  },
  weekly(16),
  on(18, "14:00", "16:00", "课程培训", "event", "二楼培训室"),
  on(21, "10:00", "11:00", "周计划", "plan"),
  on(21, "14:00", "15:30", "供应商沟通", "visit", "一楼接待室"),
  on(22, "09:00", "10:00", "部门例会", "meeting", "三楼会议室"),
  on(22, "15:00", "17:00", "课程培训", "event", "二楼培训室"),
  weekly(23),
  {
    ...on(23, "14:00", "15:00", "方案评审", "event", "二楼会议室"),
    note: "带上活动方案的第二版。",
  },
  on(23, "16:00", "17:30", "供应商沟通", "visit", "线上会议"),
  on(24, "11:00", "12:00", "一对一沟通", "meeting", "三楼会议室"),
  on(25, "09:00", "11:00", "年终总结", "plan", "大会议室"),
  on(25, "15:00", "16:30", "活动彩排", "event", "一楼大厅"),
  weekly(30),
  on(31, "18:00", "19:00", "活动截止", "event"),
];
