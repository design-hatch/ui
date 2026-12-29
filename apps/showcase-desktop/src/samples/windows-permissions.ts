import { Accessibility, Bell, Mic, Monitor } from "lucide-react";
import type { Permission } from "../layouts/permissions";

export const PERMISSIONS: readonly Permission[] = [
  {
    key: "notifications",
    title: "通知",
    description: "有人提到你时提醒",
    icon: Bell,
    state: "allowed",
  },
  {
    key: "screen",
    title: "屏幕录制",
    description: "截图和共享屏幕时需要",
    icon: Monitor,
    state: "needed",
  },
  {
    key: "accessibility",
    title: "辅助功能",
    description: "在其他应用里使用全局快捷键",
    icon: Accessibility,
    state: "needed",
  },
  {
    key: "microphone",
    title: "麦克风",
    description: "录音时需要，用到时再问也可以",
    icon: Mic,
    state: "optional",
  },
];
