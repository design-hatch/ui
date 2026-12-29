import { FileText, Film, Image, Sheet } from "lucide-react";
import type { SyncedFile } from "../layouts/tray-panel";

/** 最近同步的几个，第一个还在传 */
export const SYNCED_FILES: readonly SyncedFile[] = [
  { id: "video", name: "演示视频.mp4", icon: Film, detail: "19.2 / 32 MB" },
  { id: "notes", name: "会议记录.md", icon: FileText, detail: "刚刚" },
  { id: "cover", name: "封面图.png", icon: Image, detail: "14:20" },
  { id: "budget", name: "预算表.csv", icon: Sheet, detail: "11:05" },
];

/** 19.2 / 32 MB */
export const UPLOADING = { count: 1, percent: 60 };

export const NOTE = "带卷尺和插线板\n两点五十，街角见\n问一下雨棚能不能借";

export const TIMER_TASK = "整理报名表";

export const DRAFT = "两点五十去街角看场地，带卷尺";

/** 快速输入能存到哪里 */
export const PLACES = [
  { value: "inbox", label: "收件箱" },
  { value: "today", label: "今天" },
  { value: "plan", label: "项目计划" },
  { value: "meetings", label: "会议记录" },
];
