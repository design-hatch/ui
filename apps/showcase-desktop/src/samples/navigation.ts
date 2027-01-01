import { Calendar, Folder, History, Inbox, Star } from "lucide-react";
import type { SidebarSection } from "../components/app-sidebar";
import { DOCUMENTS } from "./documents";

/** 没处理完的有几份，写在“收件箱”旁边。标题旁边的 128 是总数 */
const open = DOCUMENTS.filter(({ status }) => status === "进行中" || status === "待审核").length;

/** 主窗口的侧边栏 */
export const NAVIGATION: readonly SidebarSection[] = [
  {
    key: "main",
    items: [
      { key: "inbox", label: "收件箱", icon: Inbox, count: open },
      { key: "today", label: "今天", icon: Calendar },
      { key: "starred", label: "已收藏", icon: Star },
      { key: "recent", label: "最近使用", icon: History },
    ],
  },
  {
    key: "projects",
    label: "项目",
    items: [
      { key: "plan", label: "项目计划", icon: Folder },
      { key: "design", label: "设计稿", icon: Folder },
      { key: "meetings", label: "会议记录", icon: Folder },
    ],
  },
];
