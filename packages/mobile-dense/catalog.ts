import type { Catalog } from "@ui/registry-builder/config";

/** 对外的组件，写法同 mobile-soft 的 catalog.ts。这一套是试点，只有 5 个组件和它们要用的分割线、加载图标 */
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
        list: { title: "列表行 ListRow、列表项 ListItem、列表分组 ListGroup" },
      },
    },
    feedback: {
      title: "反馈",
      components: {
        dialog: { title: "对话框 Dialog" },
        "bottom-sheet": { title: "底部弹层 BottomSheet" },
        spinner: { title: "加载图标 Spinner" },
      },
    },
  },
} as const satisfies Catalog;
