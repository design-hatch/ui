import { Download, ShieldCheck, Upload } from "lucide-react";
import type { Reminder } from "../layouts/message-center";
import type { Message } from "../layouts/message-entries";
import { layoutHref } from "../layouts/names";

/** 前 6 条照设计稿“消息中心_消息页”，往后的点“加载更多”才看得到 */
export const MESSAGES: readonly Message[] = [
  {
    id: "travel",
    kind: "approval",
    from: "李四",
    title: "李四提交了“差旅报销申请”",
    description: "合计 3,260 元，等你审批",
    time: "2026-12-23 14:20",
    unread: true,
    href: layoutHref("流程_审批"),
  },
  {
    id: "campaign",
    kind: "mention",
    from: "王五",
    title: "王五在“秋季活动方案”中提到你",
    description: "预算部分请再确认一下",
    time: "2026-12-23 13:30",
    unread: true,
    href: layoutHref("详情_带操作记录"),
  },
  {
    id: "report",
    kind: "system",
    from: "系统",
    icon: Download,
    title: "季度经营报表已导出",
    description: "1,284 行，文件保留 7 天",
    time: "2026-12-23 12:30",
    unread: true,
    href: layoutHref("数据_任务记录"),
  },
  {
    id: "suppliers",
    kind: "update",
    from: "赵六",
    title: "赵六更新了“供应商名单”",
    description: "新增 2 家，停用 1 家",
    time: "2026-12-22 18:42",
    href: layoutHref("详情_基础"),
  },
  {
    id: "reply",
    kind: "mention",
    from: "孙七",
    title: "孙七回复了你的评论",
    description: "已经按新的口径重新算过",
    time: "2026-12-22 16:20",
    href: layoutHref("详情_带操作记录"),
  },
  {
    id: "invite",
    kind: "update",
    from: "周八",
    title: "周八邀请你加入“年会筹备”",
    description: "你可以查看和编辑里面的内容",
    time: "2026-12-21 15:06",
  },
  {
    id: "supplies",
    kind: "approval",
    from: "周八",
    title: "周八提交了“办公用品申领”",
    description: "合计 640 元",
    time: "2026-12-20 10:12",
    decided: { passed: true, by: "张三", at: "2026-12-20 11:05" },
  },
  {
    id: "imported",
    kind: "system",
    from: "系统",
    icon: Upload,
    title: "供应商名单已导入",
    description: "成功 46 行，失败 2 行",
    time: "2026-12-19 17:48",
    href: layoutHref("数据_导入结果"),
  },
  {
    id: "handbook",
    kind: "mention",
    from: "郑十",
    title: "郑十在“新人入职手册”中提到你",
    description: "第三章请帮忙看一下",
    time: "2026-12-18 09:26",
    href: layoutHref("详情_带操作记录"),
  },
  {
    id: "signin",
    kind: "system",
    from: "系统",
    icon: ShieldCheck,
    title: "你的账号在新设备上登录",
    description: "上海，Chrome 浏览器",
    time: "2026-12-16 08:55",
  },
];

/** 设计稿右边的四个开关 */
export const REMINDERS: readonly Reminder[] = [
  {
    key: "approvals",
    label: "审批和待办",
    description: "在后台、邮件和手机上提醒。",
    on: true,
  },
  { key: "mentions", label: "提到我的", description: "在后台和手机上提醒。", on: true },
  { key: "tasks", label: "导入和导出", description: "完成或失败时提醒。", on: true },
  { key: "daily", label: "每日汇总", description: "每天 9:00 发到邮箱。", on: false },
];
