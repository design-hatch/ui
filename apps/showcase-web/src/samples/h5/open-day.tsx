import { Calendar, Coffee, Gift, MapPin, Ticket } from "lucide-react";
import type { EventProps } from "../../layouts/event";
import type { EventSignUpProps } from "../../layouts/event-sign-up";

// 照抄设计稿 web-layouts.pen
const TITLE = "周年开放日";
const PLACE = "示例市示例路 1 号 8 层";

export const OPEN_DAY: EventProps = {
  date: "1 月 2 日，周六下午",
  title: (
    <>
      {TITLE}
      <br />
      来坐坐吧
    </>
  ),
  description: "看看我们怎么工作，顺便喝杯咖啡。",
  deadline: "2027-01-01T00:00:00+08:00",
  // 从设计稿画的数字开始倒数
  now: "2026-12-24T05:17:51+08:00",
  groups: [
    {
      title: "到场就有",
      items: [
        { icon: <Coffee />, title: "手冲咖啡", note: "三种豆子，现磨现冲" },
        { icon: <Gift />, title: "周年礼袋", note: "本子、贴纸和一支好写的笔" },
        { icon: <Ticket />, title: "现场抽奖", note: "15:30 开奖，人在才有效" },
      ],
    },
    {
      title: "时间和地点",
      items: [
        { icon: <Calendar />, title: "1 月 2 日 14:00–17:00", note: "13:30 开始签到" },
        { icon: <MapPin />, title: PLACE, note: "地铁示例站 B 口，步行 5 分钟" },
      ],
    },
  ],
  rules: [
    "每人限报一次，可以带一位朋友。",
    "12 月 31 日 24:00 截止报名。",
    "来不了请提前取消，把名额留给别人。",
  ],
  seats: 26,
  signUpHref: "/open-day/sign-up",
};

/** 真的项目里是服务端的一个 .ics 文件，聊天软件里打不开 data: 开头的地址 */
const CALENDAR = `data:text/calendar;charset=utf-8,${encodeURIComponent(
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//example.com//open-day//CN",
    "BEGIN:VEVENT",
    "UID:open-day-2027@example.com",
    "DTSTAMP:20261224T000000Z",
    "DTSTART:20270102T060000Z",
    "DTEND:20270102T090000Z",
    `SUMMARY:${TITLE}`,
    `LOCATION:${PLACE}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n"),
)}`;

export const SIGN_UP = {
  title: `报名${TITLE}`,
  description: "1 月 2 日周六 14:00，填完大约 1 分钟",
  privacyHref: "/layout/法律_隐私政策",
  done: {
    time: "1 月 2 日 14:00",
    place: PLACE,
    calendarHref: CALENDAR,
    share: { title: TITLE, href: "/open-day" },
  },
} satisfies Omit<EventSignUpProps, "onSend">;
