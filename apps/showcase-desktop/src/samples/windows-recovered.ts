import { FileText, Sheet } from "lucide-react";
import type { RecoveredFile } from "../layouts/recover";

/** 上次退出时没保存的 */
export const RECOVERED: readonly RecoveredFile[] = [
  { id: "plan", name: "项目计划", icon: FileText, saved: "2026-12-23 14:26" },
  { id: "budget", name: "预算表", icon: Sheet, saved: "2026-12-23 14:10" },
  { id: "untitled", name: "未命名", icon: FileText, saved: "2026-12-23 13:52" },
];
