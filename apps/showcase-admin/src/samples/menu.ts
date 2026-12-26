import {
  ChartColumn,
  Clock3,
  FileText,
  FolderTree,
  History,
  Inbox,
  LayoutDashboard,
  List,
  Settings,
  Tag,
  Trash2,
  User,
  Users,
} from "lucide-react";
import type { SideMenuGroup } from "@/components/ui/side-menu";
import type { TopMenuItem } from "@/components/ui/top-bar";
import { layoutHref } from "../layouts/names";

/** 样板页面里的菜单。没做的页面都指回目录 */
export const MENU: readonly SideMenuGroup[] = [
  {
    items: [
      { key: "overview", label: "概览", icon: LayoutDashboard, href: layoutHref("概览_数据看板") },
      { key: "workspace", label: "工作台", icon: Inbox, href: layoutHref("概览_工作台"), badge: 3 },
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
          { key: "all", label: "全部内容", href: layoutHref("列表_表格") },
          { key: "categories", label: "分类", href: "/layouts" },
          { key: "trash", label: "回收站", href: "/layouts" },
        ],
      },
      {
        key: "members",
        label: "成员",
        icon: Users,
        children: [
          { key: "people", label: "全部成员", href: layoutHref("系统_成员") },
          { key: "departments", label: "部门和成员", href: layoutHref("列表_左树右表") },
          { key: "roles", label: "角色权限", href: layoutHref("系统_角色权限") },
        ],
      },
      { key: "reports", label: "报表", icon: ChartColumn, href: "/layouts" },
    ],
  },
  {
    label: "系统",
    items: [
      { key: "settings", label: "设置", icon: Settings, href: layoutHref("系统_系统设置") },
      { key: "logs", label: "操作日志", icon: History, href: layoutHref("系统_操作日志") },
    ],
  },
];

/** 一级放在顶部时的菜单，用在顶部导航和混合导航。“内容”指回传进来的那一屏 */
export const topMenu = (content: string): readonly TopMenuItem[] => [
  { key: "overview", label: "概览", href: layoutHref("概览_数据看板") },
  { key: "content", label: "内容", href: content },
  { key: "members", label: "成员", href: layoutHref("列表_左树右表") },
  { key: "reports", label: "报表", href: "/layouts" },
  { key: "settings", label: "设置", href: layoutHref("系统_系统设置") },
];

/** 混合导航时，侧边只放“内容”下面的二级 */
export const CONTENT_MENU: readonly SideMenuGroup[] = [
  {
    items: [
      { key: "all", label: "全部内容", icon: List, href: layoutHref("框架_混合导航") },
      { key: "mine", label: "我创建的", icon: User, href: "/layouts" },
      { key: "review", label: "待审核", icon: Clock3, href: "/layouts", badge: 3 },
    ],
  },
  {
    label: "管理",
    items: [
      { key: "categories", label: "分类", icon: FolderTree, href: "/layouts" },
      { key: "tags", label: "标签", icon: Tag, href: "/layouts" },
      { key: "trash", label: "回收站", icon: Trash2, href: "/layouts" },
    ],
  },
];
