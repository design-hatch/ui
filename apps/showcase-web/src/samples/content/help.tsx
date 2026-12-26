import { Calendar, CircleUserRound, FileText, Receipt, ShieldCheck, Users } from "lucide-react";
import type { HelpCenterProps } from "../../layouts/help-center";

// 帮助中心，照抄设计稿 web-layouts.pen
export const POPULAR = ["重设密码", "邀请成员", "开发票"];

export const TOPICS: HelpCenterProps["topics"] = [
  {
    icon: <CircleUserRound />,
    title: "账号和登录",
    description: "注册、密码、换手机号",
    href: "/help/account",
  },
  {
    icon: <FileText />,
    title: "文档和编辑",
    description: "模板、评论、历史版本",
    href: "/help/documents",
  },
  {
    icon: <Calendar />,
    title: "日程",
    description: "约时间、时区、提醒",
    href: "/help/calendar",
  },
  {
    icon: <Users />,
    title: "团队和成员",
    description: "邀请、权限、外部访客",
    href: "/help/team",
  },
  {
    icon: <Receipt />,
    title: "付费和发票",
    description: "升级、退款、开发票",
    href: "/help/billing",
  },
  {
    icon: <ShieldCheck />,
    title: "数据和安全",
    description: "备份、导出、删除账号",
    href: "/help/security",
  },
];

/** 后三条的回答设计稿没写，按别的页面里的说法补上 */
export const HELP_QUESTIONS = [
  {
    question: "怎么重设密码？",
    answer:
      "在登录页点“忘记密码”，输入注册时用的邮箱，按邮件里的链接设置新密码。链接 30 分钟内有效。",
  },
  {
    question: "怎么邀请成员？",
    answer:
      "打开“设置”，选择“成员”，点“复制邀请链接”发给要加入的人。对方登录后就会出现在成员列表里。",
  },
  {
    question: "怎么开发票？",
    answer: "打开“设置”，选择“付费”，在付款记录里点“开发票”，填好抬头，电子发票会发到你的邮箱。",
  },
  {
    question: "删掉的文档能找回吗？",
    answer: "能。删掉的文档在回收站里保留 30 天，点“恢复”就回到原来的位置。",
  },
];

export const SUPPORT = {
  description: "工作日 9 点到 21 点有人在线，平均 40 秒回复。",
  chatHref: "/contact",
  mailHref: "mailto:help@example.com",
};
