import { FileText, FileX, Image, Table } from "lucide-react";
import type { RecentFile } from "../layouts/welcome";

/** 最近打开的。最后一份已经不在原来的地方 */
export const RECENT: readonly RecentFile[] = [
  {
    id: "plan",
    name: "项目计划",
    icon: FileText,
    place: "文稿 / 工作",
    opened: "2026-12-23 14:30",
  },
  {
    id: "notes",
    name: "会议记录",
    icon: FileText,
    place: "文稿 / 工作",
    opened: "2026-12-23 09:12",
  },
  {
    id: "budget",
    name: "预算表",
    icon: Table,
    place: "文稿 / 工作 / 财务",
    opened: "2026-12-22 16:40",
  },
  { id: "cover", name: "封面图", icon: Image, place: "图片", opened: "2026-12-21 11:40" },
  { id: "outline", name: "采访提纲", icon: FileText, place: "文稿", opened: "2026-12-12 10:05" },
  {
    id: "venue",
    name: "场地合同",
    icon: FileX,
    place: "文稿",
    opened: "2026-12-01 15:20",
    missing: true,
  },
];
