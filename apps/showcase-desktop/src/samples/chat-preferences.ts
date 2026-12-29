import {
  Bell,
  HardDrive,
  Keyboard,
  Palette,
  Settings,
  SlidersHorizontal,
  User,
} from "lucide-react";
import type { IconComponent } from "@/components/ui/lib";
import type { PreferenceCategory, PreferenceValues } from "../layouts/preferences";
import { ME } from "./people";

const options = (...list: readonly (readonly [value: string, label: string])[]) =>
  list.map(([value, label]) => ({ value, label }));

/**
 * 常规、快捷键、通知和邮件通知照设计稿，其余几类设计稿没画，放几项常见的。
 * “通知”两个字别再写进别的说明里：搜索设置那一屏正好 4 项
 */
export const PREFERENCES: readonly (PreferenceCategory & { icon: IconComponent })[] = [
  {
    key: "general",
    label: "常规",
    icon: Settings,
    sections: [
      {
        title: "启动",
        settings: [
          {
            key: "launch",
            type: "switch",
            title: "开机时启动",
            description: "登录系统后在后台运行，不弹出窗口",
          },
          {
            key: "open-with",
            type: "select",
            title: "打开应用时",
            options: options(
              ["last", "恢复上次的窗口"],
              ["inbox", "打开收件箱"],
              ["new", "新建文档"],
            ),
          },
        ],
      },
      {
        title: "语言和地区",
        settings: [
          {
            key: "language",
            type: "select",
            title: "语言",
            description: "重启应用后生效",
            options: options(["system", "跟随系统"], ["zh", "简体中文"], ["en", "English"]),
          },
          {
            key: "week",
            type: "select",
            title: "每周第一天",
            options: options(["1", "星期一"], ["0", "星期日"], ["6", "星期六"]),
          },
        ],
      },
      {
        title: "更新",
        settings: [
          {
            key: "update",
            type: "switch",
            title: "自动更新",
            description: "在后台下载，退出时安装",
          },
          { key: "version", type: "value", title: "当前版本", text: "2.4.0" },
        ],
      },
    ],
  },
  {
    key: "appearance",
    label: "外观",
    icon: Palette,
    sections: [
      {
        settings: [
          {
            key: "scheme",
            type: "select",
            title: "主题",
            options: options(["system", "跟随系统"], ["light", "浅色"], ["dark", "深色"]),
          },
          {
            key: "density",
            type: "select",
            title: "列表密度",
            options: options(["normal", "标准"], ["compact", "紧凑"]),
          },
        ],
      },
    ],
  },
  {
    key: "notifications",
    label: "通知",
    icon: Bell,
    sections: [
      {
        settings: [
          {
            key: "notify",
            type: "switch",
            title: "允许通知",
            description: "在系统的通知中心里显示",
          },
          {
            key: "sound",
            type: "select",
            title: "通知声音",
            needs: "notify",
            options: options(["soft", "轻柔"], ["bright", "清脆"], ["none", "没有声音"]),
          },
          {
            key: "quiet",
            type: "switch",
            title: "免打扰",
            description: "每天 22:00 到 8:00",
            needs: "notify",
          },
        ],
      },
    ],
  },
  {
    key: "hotkeys",
    label: "快捷键",
    icon: Keyboard,
    note: "点右边的框，再按下新的组合键",
    sections: [
      {
        title: "全局，应用在后台时也有效",
        settings: [
          { key: "quick-input", type: "hotkey", title: "快速输入", everywhere: true },
          { key: "toggle-window", type: "hotkey", title: "显示或隐藏主窗口", everywhere: true },
        ],
      },
      {
        title: "应用内",
        settings: [
          { key: "palette", type: "hotkey", title: "命令面板" },
          { key: "new-folder", type: "hotkey", title: "新建文件夹" },
          { key: "sidebar", type: "hotkey", title: "显示侧边栏" },
        ],
      },
    ],
  },
  {
    key: "account",
    label: "账号",
    icon: User,
    sections: [
      {
        settings: [
          { key: "email", type: "value", title: "当前账号", text: ME.email },
          {
            key: "mail",
            type: "switch",
            title: "邮件通知",
            description: "每天早上把没读的消息发到邮箱",
          },
          { key: "switch-account", type: "link", title: "切换账号" },
        ],
      },
    ],
  },
  {
    key: "storage",
    label: "存储",
    icon: HardDrive,
    sections: [
      {
        settings: [
          { key: "folder", type: "link", title: "下载位置", text: "下载" },
          {
            key: "cache",
            type: "select",
            title: "缓存最多占用",
            description: "超过以后先清理最久没打开的",
            options: options(["1", "1 GB"], ["5", "5 GB"], ["20", "20 GB"]),
          },
        ],
      },
    ],
  },
  {
    key: "advanced",
    label: "高级",
    icon: SlidersHorizontal,
    sections: [
      {
        settings: [
          {
            key: "gpu",
            type: "switch",
            title: "硬件加速",
            description: "画面闪烁时可以关掉，重启应用后生效",
          },
          {
            key: "report",
            type: "switch",
            title: "发送使用情况",
            description: "帮助改进应用，不包含文件内容",
          },
        ],
      },
    ],
  },
];

export const HOTKEYS: PreferenceValues = {
  "quick-input": "mod+shift+k",
  "toggle-window": "mod+shift+o",
  palette: "mod+shift+p",
  "new-folder": "mod+shift+n",
  sidebar: "mod+b",
};

export const PREFERENCE_VALUES: PreferenceValues = {
  launch: true,
  "open-with": "last",
  language: "system",
  week: "1",
  update: true,
  density: "normal",
  notify: true,
  sound: "soft",
  quiet: true,
  mail: false,
  cache: "5",
  gpu: true,
  report: false,
  ...HOTKEYS,
};
