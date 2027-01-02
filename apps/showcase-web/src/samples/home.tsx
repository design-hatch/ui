import {
  Calendar,
  ChartColumn,
  Circle,
  Diamond,
  Hexagon,
  ListChecks,
  Lock,
  Pentagon,
  Square,
  Triangle,
  Users,
  Workflow,
} from "lucide-react";
import portrait from "../assets/photos/portrait-05.jpg";
import type { Voice } from "../layouts/blocks/voices";

// 首页各区块的内容，照抄设计稿 web-layouts.pen
export const LOGOS = [
  { name: "远山", icon: <Circle /> },
  { name: "青禾", icon: <Hexagon /> },
  { name: "北辰", icon: <Triangle /> },
  { name: "云帆", icon: <Square /> },
  { name: "拾光", icon: <Diamond /> },
  { name: "千屿", icon: <Pentagon /> },
];

export const FEATURES = [
  {
    icon: <Users />,
    title: "一起编辑",
    description: "多人同时改一份文档，改了哪里一眼看清。",
  },
  {
    icon: <ListChecks />,
    title: "自动整理待办",
    description: "会议结束后，决定和待办自动列出来。",
  },
  {
    icon: <Calendar />,
    title: "日程安排",
    description: "合并每个人的空闲时间，几秒找到时段。",
  },
  {
    icon: <ChartColumn />,
    title: "数据报表",
    description: "常用指标自动更新，不用每周手工汇总。",
  },
  { icon: <Workflow />, title: "自动流程", description: "重复的步骤交给它，人只处理例外。" },
  { icon: <Lock />, title: "成员权限", description: "按文件夹设置谁能看、谁能改。" },
];

export const STEPS = [
  { title: "建一个团队", description: "用邮箱注册，给团队起个名字就好。" },
  { title: "邀请成员", description: "把链接发到群里，点开就能加入。" },
  { title: "写第一份文档", description: "从模板开始，或者把现有的文件拖进来。" },
];

export const STATS = [
  { value: "98.6", unit: "%", label: "按时完成的任务", footer: "2026 年全年" },
  { value: "3.2", unit: "小时", label: "每人每周少开的会", footer: "使用三个月后的抽样" },
  { value: "12", unit: "万", label: "正在使用的团队", footer: "截至 2026 年 12 月" },
  { value: "40", unit: "秒", label: "客服平均响应", footer: "工作日 9 点到 21 点" },
];

export const FEATURED_VOICE = {
  quote: "换过来的第一个月，项目延期从六个降到一个。大家不再问“现在到哪一步了”。",
  name: "陆远",
  role: "运营总监",
  image: <img src={portrait} alt="" />,
};

export const VOICES: Voice[] = [
  {
    quote: "以前每周要花半天整理进度，现在打开就能看到，省下来的时间都用在真正的工作上。",
    name: "许然",
    role: "设计团队负责人",
  },
  {
    quote: "新同事第一天就能看懂项目在做什么，不用再找人从头讲一遍。",
    name: "周宁",
    role: "教学主任",
  },
  {
    quote: "开会前大家已经把意见写在文档里，会上只花十分钟定下来。",
    name: "林晓",
    role: "产品设计",
  },
];

export const QUESTIONS = [
  {
    question: "可以先试用再付费吗？",
    answer:
      "可以。所有功能免费试用 14 天，不需要绑定付款方式。到期后自动转为免费版，已有的内容都会保留。",
  },
  {
    question: "随时可以取消吗？",
    answer: "可以。取消后用到这一期结束，不再扣款，已有的内容可以导出。",
  },
  {
    question: "数据存在哪里？",
    answer: "存在你注册时选的地区，每天自动备份。删除的内容 30 天后彻底清除。",
  },
  {
    question: "支持多少人一起用？",
    answer: "免费版最多 5 人，团队版最多 50 人。人数更多时联系我们，按需要报价。",
  },
];
