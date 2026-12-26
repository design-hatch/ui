import type { TimelineItem } from "@/components/ui/timeline";

const ADDED = { label: "新功能" };
const IMPROVED = { label: "改进", tone: "success" } as const;

// 最近三条照抄设计稿 web.lib.pen 的时间线
export const RECENT: TimelineItem[] = [
  {
    id: "export",
    date: <time dateTime="2026-12-18">12月18日</time>,
    title: "可以导出为表格了",
    tag: ADDED,
    description: "在文档右上角点“导出”，选择需要的列，几秒钟就能拿到文件。团队版和企业版可用。",
  },
  {
    id: "time-zones",
    date: <time dateTime="2026-11-26">11月26日</time>,
    title: "日程支持多个时区",
    tag: IMPROVED,
    description: "安排会议时同时显示每个人的当地时间，跨地区开会不用再换算。",
  },
  {
    id: "speed",
    date: <time dateTime="2026-10-30">10月30日</time>,
    title: "打开速度更快",
    tag: IMPROVED,
    description: "大文件的打开时间缩短约一半，网络不好时先显示文字，图片随后加载。",
  },
];

/** 点了“看更早的更新”才出来的，设计稿没画 */
export const EARLIER: TimelineItem[] = [
  {
    id: "templates",
    date: <time dateTime="2026-09-24">9月24日</time>,
    title: "例会和周报有了模板",
    tag: ADDED,
    description: "新建文档时直接选，格子已经准备好。所有套餐可用。",
  },
  {
    id: "guest",
    date: <time dateTime="2026-08-27">8月27日</time>,
    title: "外部访客可以留言",
    tag: IMPROVED,
    description: "收到分享链接的人不用注册，也能在原文旁边写意见。团队版和企业版可用。",
  },
];
