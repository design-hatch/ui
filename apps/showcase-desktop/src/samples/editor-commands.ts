import { CalendarPlus, FileText, Folder, FolderOpen, Moon, Users, Wifi } from "lucide-react";
import type { CommandItem } from "@ui/desktop/command-palette";

/** 命令面板的示例里能找到的文件 */
export const EDITOR_FILES: readonly CommandItem[] = [
  {
    value: "meetings",
    label: "会议记录",
    description: "项目资料",
    icon: Folder,
    keywords: "huiyijilu hyjl",
  },
  {
    value: "plan",
    label: "项目计划",
    description: "项目资料",
    icon: FileText,
    keywords: "xiangmujihua xmjh",
  },
  {
    value: "first-meeting",
    label: "第一次会议.md",
    description: "会议记录",
    icon: FileText,
    keywords: "diyicihuiyi dychy",
  },
  {
    value: "long",
    label: "2026 年下半年各部门的预算和实际支出对照（含差旅、办公用品和外包）最终确认版.xlsx",
    description: "项目资料 / 财务 / 2026",
    icon: FileText,
    keywords: "yusuan ys",
  },
];

export const EDITOR_COMMANDS: readonly CommandItem[] = [
  {
    value: "new-meeting",
    label: "新建会议记录",
    icon: CalendarPlus,
    keywords: "xinjianhuiyijilu xjhyjl",
  },
  {
    value: "open-folder",
    label: "打开文件夹…",
    icon: FolderOpen,
    shortcut: "mod+shift+o",
    keywords: "dakaiwenjianjia dkwjj",
  },
  {
    value: "invite",
    label: "邀请别人一起编辑",
    description: "要先登录",
    icon: Users,
    disabled: true,
    keywords: "yaoqing yq",
  },
];

export const EDITOR_SETTINGS: readonly CommandItem[] = [
  { value: "dark", label: "外观", description: "偏好设置", icon: Moon, keywords: "waiguan wg" },
  {
    value: "network",
    label: "网络和代理",
    description: "偏好设置",
    icon: Wifi,
    keywords: "wangluo wl",
  },
];
