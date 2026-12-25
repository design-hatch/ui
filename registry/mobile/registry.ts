import type { RegistryConfig } from "@ui/registry-builder/config";

/** 移动端的清单配置，pnpm build 按它生成 r/mobile/ */
export default {
  namespace: "@ui-mobile",
  peers: ["react", "react-native", "nativewind", "react-native-svg"],
  titles: {
    button: "按钮 Button",
    "text-field": "文本框 TextField",
    list: "列表项 ListItem、列表分组 ListGroup、分割线 Divider",
    dialog: "对话框 Dialog",
    "page-state": "整页状态 PageState",
    spinner: "加载图标 Spinner",
    "status-icon": "状态图标 StatusIcon",
  },
  theme: {
    platform: "native",
    target: "src/ui-theme.css",
    docs: '在全局 CSS 里，写在 Tailwind 和 NativeWind 主题之后：@import "./ui-theme.css";',
  },
} satisfies RegistryConfig;
