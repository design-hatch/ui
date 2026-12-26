import type { RegistryConfig } from "@ui/registry-builder/config";

/** 分类用设计稿组件库里的页面名，见 workspace 仓库的 platforms/admin/README.md。展示应用也按它分页 */
export const CATEGORIES = ["基础", "表单", "导航", "表格", "展示", "图表", "反馈"] as const;
type Category = (typeof CATEGORIES)[number];

/** 管理后台的清单配置，pnpm build 按它生成 r/admin/ */
export default {
  namespace: "@ui-admin",
  peers: ["react", "react-dom"],
  dependencies: {
    // 焦点、键盘、浮层的行为。下拉选择的搜索用到的 Select.FilterProvider、密码框用到的 PasswordFieldPreview 还是预览版，升级后先试一遍
    "@base-ui/react": "^1.10.0",
    "lucide-react": "^1.96.0",
  },
  components: {
    button: { title: "按钮 Button", categories: ["基础"] },
    "icon-button": { title: "图标按钮 IconButton", categories: ["基础"] },
    divider: { title: "分割线 Divider", categories: ["基础"] },
    kbd: { title: "快捷键 Kbd", categories: ["基础"] },
    "brand-logo": { title: "品牌标志 BrandLogo", categories: ["基础"] },
    "button-group": {
      title: "按钮组 ButtonGroup、按钮带下拉 SplitButton",
      categories: ["基础"],
    },
    link: { title: "链接 Link", categories: ["基础"] },
    "payment-logo": {
      title: "支付方式标志 PaymentLogo",
      categories: ["基础"],
      officialColors: true,
    },
    "text-field": { title: "文本框 TextField", categories: ["表单"] },
    "form-item": { title: "表单项 FormItem", categories: ["表单"] },
    "text-area": { title: "多行文本 TextArea", categories: ["表单"] },
    "search-field": { title: "搜索框 SearchField", categories: ["表单"] },
    checkbox: { title: "复选 Checkbox", categories: ["表单"] },
    switch: { title: "开关 Switch", categories: ["表单"] },
    "select-field": { title: "下拉选择 SelectField、选择面板 SelectPanel", categories: ["表单"] },
    "password-field": { title: "密码框 PasswordField", categories: ["表单"] },
    "password-strength": { title: "密码强度 PasswordStrength", categories: ["表单"] },
    "number-field": { title: "数字框 NumberField", categories: ["表单"] },
    "otp-field": { title: "验证码 OtpField", categories: ["表单"] },
    radio: { title: "单选 Radio、RadioGroup", categories: ["表单"] },
    "option-card": { title: "选项卡片 OptionCard", categories: ["表单"] },
    slider: { title: "滑块 Slider", categories: ["表单"] },
    "segmented-control": { title: "分段控件 SegmentedControl", categories: ["表单"] },
    "org-switcher": { title: "组织切换 OrgSwitcher", categories: ["导航"] },
    "side-menu": { title: "侧边菜单 SideMenu", categories: ["导航"] },
    breadcrumb: { title: "面包屑 Breadcrumb", categories: ["导航"] },
    "top-bar": { title: "顶部栏 TopBar", categories: ["导航"] },
    pagination: { title: "分页 Pagination", categories: ["导航"] },
    "dropdown-menu": { title: "下拉菜单 DropdownMenu", categories: ["导航"] },
    "page-header": { title: "页头 PageHeader", categories: ["导航"] },
    table: { title: "表格 Table", categories: ["表格"] },
    "table-cells": { title: "单元格 NameCell、PersonCell 等", categories: ["表格"] },
    "table-toolbar": { title: "表格工具栏 TableToolbar", categories: ["表格"] },
    "bulk-action-bar": { title: "批量操作栏 BulkActionBar", categories: ["表格"] },
    avatar: { title: "头像 Avatar", categories: ["展示"] },
    tag: { title: "标签 Tag", categories: ["展示"] },
    badge: { title: "徽标 Badge", categories: ["展示"] },
    "status-dot": { title: "状态点 StatusDot", categories: ["展示"] },
    toast: { title: "轻提示 Toast", categories: ["反馈"] },
    dialog: { title: "对话框 Dialog", categories: ["反馈"] },
    "confirm-dialog": { title: "二次确认 ConfirmDialog", categories: ["反馈"] },
    tooltip: { title: "文字提示 Tooltip", categories: ["反馈"] },
    spinner: { title: "加载图标 Spinner", categories: ["反馈"] },
    "status-icon": { title: "状态图标 StatusIcon", categories: ["反馈"] },
    "empty-state": { title: "空状态 EmptyState", categories: ["反馈"] },
  },
  theme: {
    platform: "web",
    target: "src/ui-theme.css",
    docs: '在全局 CSS 里，写在 @import "tailwindcss" 之后：@import "./ui-theme.css";',
  },
} satisfies RegistryConfig<Category>;
