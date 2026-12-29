import { FileTextIcon, ImageIcon } from "@/components/ui/icons";
import type { SampleFile } from "../layouts/files";
import { BookOpenIcon, CookingPotIcon, FolderIcon, MusicIcon, SheetIcon } from "../sample-icons";

export const FILES: readonly SampleFile[] = [
  { icon: FileTextIcon, name: "会议记录", time: "今天 10:24" },
  { icon: ImageIcon, name: "旅行照片", time: "昨天 18:02" },
  { icon: SheetIcon, name: "预算表", time: "12月21日" },
  { icon: FolderIcon, name: "设计素材", time: "12月20日" },
  { icon: BookOpenIcon, name: "读书笔记", time: "12月15日" },
  { icon: ImageIcon, name: "活动海报", time: "12月12日" },
  { icon: MusicIcon, name: "课程录音", time: "12月8日" },
  { icon: CookingPotIcon, name: "菜谱合集", time: "12月3日" },
];
