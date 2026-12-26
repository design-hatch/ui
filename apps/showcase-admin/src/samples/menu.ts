import {
  ChartColumn,
  FileText,
  History,
  Inbox,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import type { SideMenuGroup } from "@/components/ui/side-menu";

/** 样板页面里的菜单。没做的页面都指回目录 */
export const MENU: readonly SideMenuGroup[] = [
  {
    items: [
      { key: "overview", label: "概览", icon: LayoutDashboard, href: "/layouts" },
      { key: "workspace", label: "工作台", icon: Inbox, href: "/layouts", badge: 3 },
    ],
  },
  {
    label: "业务",
    items: [
      {
        key: "content",
        label: "内容",
        icon: FileText,
        children: [
          { key: "all", label: "全部内容", href: "/layout/列表_表格" },
          { key: "categories", label: "分类", href: "/layouts" },
          { key: "trash", label: "回收站", href: "/layouts" },
        ],
      },
      { key: "members", label: "成员", icon: Users, href: "/layouts" },
      { key: "reports", label: "报表", icon: ChartColumn, href: "/layouts" },
    ],
  },
  {
    label: "系统",
    items: [
      { key: "settings", label: "设置", icon: Settings, href: "/layouts" },
      { key: "logs", label: "操作日志", icon: History, href: "/layouts" },
    ],
  },
];
