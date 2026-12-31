import type { Catalog } from "@ui/registry-builder/config";

/** 对外的组件，写法同 mobile-soft 的 catalog.ts。这一套只有几个组件，先用来验证两套能共用基础库 */
export default {
  groups: {
    basic: {
      title: "基础",
      components: {
        button: { title: "按钮 Button" },
        divider: { title: "分割线 Divider" },
      },
    },
    form: {
      title: "表单",
      components: {
        "text-field": { title: "文本框 TextField" },
      },
    },
    list: {
      title: "列表",
      components: {
        "list": { title: "列表行 ListRow、列表项 ListItem、列表分组 ListGroup" },
        "swipe-action": { title: "左滑操作 SwipeAction" },
      },
    },
    feedback: {
      title: "反馈",
      components: {
        "dialog": { title: "对话框 Dialog" },
        "bottom-sheet": { title: "底部弹层 BottomSheet" },
        "action-sheet": { title: "操作菜单 ActionSheet" },
        "spinner": { title: "加载图标 Spinner" },
      },
    },
  },
  // common/ 里对外的零件
  shared: [
    "fade-layer",
    "icons",
    "lib",
    "motion",
    "overlay",
    "popup",
    "press-layer",
    "sheet",
    "text",
    "use-sides",
  ],
} as const satisfies Catalog;
