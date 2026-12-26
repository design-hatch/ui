import type { MainFeature } from "../../layouts/features";
import { EditingScene, Mockup, ProgressScene, ScheduleScene } from "../app-preview";
import { FEATURES } from "../home";

const center = "flex w-full justify-center";

// 功能页的内容，照抄设计稿 web-layouts.pen
export const MAIN_FEATURES: MainFeature[] = [
  {
    id: "editing",
    label: "一起编辑",
    title: "改动实时同步，不用传文件",
    description: "谁在改、改了哪里，光标旁边就能看到。断网时先存在本机，联网后自动合并。",
    points: ["历史版本随时找回", "评论直接写在原文旁边", "外部访客只看到分享的部分"],
    link: { label: "了解一起编辑", href: "/help/editing" },
    scene: (
      <Mockup label="示意图：文档旁边有一条刚写下的评论" className={center}>
        <EditingScene />
      </Mockup>
    ),
  },
  {
    id: "progress",
    label: "项目进度",
    title: "每件事谁在做，一眼看清",
    description: "待办自动归到负责的人，临近截止时提醒一次，不反复打扰。",
    points: ["按人、按项目、按日期三种看法", "延期的事排在最前面", "每周一自动发一份小结"],
    link: { label: "了解项目进度", href: "/help/progress" },
    scene: (
      <Mockup label="示意图：三件事分别是已完成、进行中和明天到期" className={center}>
        <ProgressScene />
      </Mockup>
    ),
  },
  {
    id: "schedule",
    label: "日程安排",
    title: "找时间这件事，几秒就够",
    description: "把大家的日历叠在一起，空闲的时段自动标出来，选一个就能发出邀请。",
    points: ["跨时区自动换算", "会议纪要直接连到日程", "改期后自动通知每个人"],
    link: { label: "了解日程安排", href: "/help/schedule" },
    scene: (
      <Mockup label="示意图：三个时段里，下午两点到三点全员有空" className={center}>
        <ScheduleScene />
      </Mockup>
    ),
  },
];

export const OTHER_FEATURES = FEATURES.filter(({ title }) =>
  ["自动整理待办", "自动流程", "成员权限"].includes(title),
);
