import type { RegistryConfig } from "@ui/registry-builder/config";

/** 分类用设计稿组件库里的页面名，见 workspace 仓库的 platforms/mobile/README.md。展示应用也按它分页 */
export const CATEGORIES = ["基础", "表单", "导航", "列表", "展示", "反馈", "场景"] as const;
type Category = (typeof CATEGORIES)[number];

/** 移动端的清单配置，pnpm build 按它生成 r/mobile/ */
export default {
  namespace: "@ui-mobile",
  peers: [
    "react",
    "react-native",
    "nativewind",
    "react-native-svg",
    // 动画和手势
    "react-native-reanimated",
    "react-native-worklets",
    "react-native-gesture-handler",
    "react-native-safe-area-context",
    // 只在 haptics.ts 里用
    "expo-haptics",
  ],
  components: {
    button: { title: "按钮 Button", categories: ["基础"] },
    "icon-button": { title: "图标按钮 IconButton", categories: ["基础"] },
    fab: { title: "悬浮按钮 Fab", categories: ["基础"] },
    link: { title: "链接 Link", categories: ["基础"] },
    "text-field": { title: "文本框 TextField", categories: ["表单"] },
    "text-area": { title: "多行文本 TextArea", categories: ["表单"] },
    "search-field": { title: "搜索框 SearchField", categories: ["表单"] },
    "password-field": { title: "密码框 PasswordField", categories: ["表单"] },
    "otp-field": { title: "验证码 OtpField", categories: ["表单"] },
    stepper: { title: "数字步进器 Stepper", categories: ["表单"] },
    checkbox: { title: "复选 Checkbox", categories: ["表单"] },
    radio: { title: "单选 Radio", categories: ["表单"] },
    switch: { title: "开关 Switch", categories: ["表单"] },
    slider: { title: "滑块 Slider", categories: ["表单"] },
    "segmented-control": { title: "分段控件 SegmentedControl", categories: ["表单"] },
    rating: { title: "评分 Rating、评分展示 RatingSummary", categories: ["表单"] },
    "select-field": { title: "选择框 SelectField", categories: ["表单"] },
    "quick-date": { title: "快选日期 QuickDate", categories: ["表单"] },
    "top-bar": { title: "顶部栏 TopBar", categories: ["导航"] },
    "tab-bar": { title: "底部标签栏 TabBar", categories: ["导航"] },
    "bottom-bar": { title: "底部操作栏 BottomBar", categories: ["导航"] },
    tabs: { title: "标签页 Tabs", categories: ["导航"] },
    steps: { title: "步骤条 Steps", categories: ["导航"] },
    drawer: { title: "侧边抽屉 Drawer", categories: ["导航"] },
    "entry-grid": { title: "宫格入口 EntryGrid", categories: ["导航"] },
    list: {
      title: "列表项 ListItem、列表分组 ListGroup、分割线 Divider",
      // 分割线在设计稿里放在“基础”页
      categories: ["列表", "基础"],
    },
    "photo-item": { title: "图文列表项 PhotoItem", categories: ["列表"] },
    "photo-card": { title: "图文卡片 PhotoCard", categories: ["列表"] },
    "flat-list": { title: "通栏列表 FlatList", categories: ["列表"] },
    "section-header": { title: "区块标题 SectionHeader", categories: ["列表"] },
    "pull-refresh": { title: "下拉刷新 PullRefresh", categories: ["列表"] },
    "load-more": { title: "上拉加载 LoadMore", categories: ["列表"] },
    "swipe-action": { title: "左滑操作 SwipeAction", categories: ["列表"] },
    "context-menu": { title: "长按菜单 ContextMenu", categories: ["列表"] },
    "index-bar": { title: "索引条 IndexBar", categories: ["列表"] },
    "filter-dropdown": { title: "下拉筛选 FilterDropdown", categories: ["列表"] },
    avatar: { title: "头像 Avatar、头像组 AvatarGroup", categories: ["展示"] },
    tag: { title: "标签 Tag", categories: ["展示"] },
    chip: { title: "筛选标签 Chip", categories: ["展示"] },
    badge: { title: "徽标 Badge", categories: ["展示"] },
    // 顺序同设计稿的“反馈”页
    toast: { title: "轻提示 Toast", categories: ["反馈"] },
    banner: { title: "横幅 Banner", categories: ["反馈"] },
    dialog: { title: "对话框 Dialog", categories: ["反馈"] },
    tooltip: { title: "气泡提示 Tooltip", categories: ["反馈"] },
    "progress-bar": { title: "进度条 ProgressBar", categories: ["反馈"] },
    "progress-ring": { title: "环形进度 ProgressRing", categories: ["反馈"] },
    "bottom-sheet": { title: "底部弹层 BottomSheet", categories: ["反馈"] },
    "action-sheet": { title: "操作菜单 ActionSheet", categories: ["反馈"] },
    spinner: { title: "加载图标 Spinner", categories: ["反馈"] },
    loading: { title: "加载 Loading", categories: ["反馈"] },
    skeleton: { title: "骨架屏 Skeleton", categories: ["反馈"] },
    "status-icon": { title: "状态图标 StatusIcon", categories: ["反馈"] },
    "page-state": { title: "整页状态 PageState", categories: ["反馈"] },
  },
  theme: {
    platform: "native",
    target: "src/ui-theme.css",
    docs: '在全局 CSS 里，写在 Tailwind 和 NativeWind 主题之后：@import "./ui-theme.css";',
  },
} satisfies RegistryConfig<Category>;
