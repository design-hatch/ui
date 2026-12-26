import type { RegistryConfig } from "@ui/registry-builder/config";

/** 分类用设计稿组件库里的页面名，见 workspace 仓库的 platforms/web/README.md。展示应用也按它分页 */
export const CATEGORIES = ["基础", "表单", "导航", "展示", "营销", "反馈"] as const;
type Category = (typeof CATEGORIES)[number];

/** 网站端的清单配置，pnpm build 按它生成 r/web/ */
export default {
  namespace: "@ui-web",
  peers: ["react", "react-dom"],
  dependencies: {
    // 焦点、键盘、浮层的行为
    "@base-ui/react": "^1.10.0",
    "lucide-react": "^1.96.0",
  },
  components: {
    button: { title: "按钮 Button", categories: ["基础"] },
    "icon-button": { title: "图标按钮 IconButton", categories: ["基础"] },
    link: { title: "链接 Link", categories: ["基础"] },
    "feature-icon": { title: "功能图标 FeatureIcon", categories: ["基础"] },
    divider: { title: "分割线 Divider", categories: ["基础"] },
    checkbox: { title: "复选 Checkbox", categories: ["表单"] },
    "text-field": { title: "文本框 TextField", categories: ["表单"] },
    "text-area": { title: "多行文本 TextArea", categories: ["表单"] },
    "password-field": { title: "密码框 PasswordField", categories: ["表单"] },
    "search-field": { title: "搜索框 SearchField", categories: ["表单"] },
    "otp-field": { title: "验证码 OtpField", categories: ["表单"] },
    "subscribe-field": { title: "订阅框 SubscribeField", categories: ["表单"] },
    "select-field": { title: "下拉选择 SelectField、选择面板 SelectPanel", categories: ["表单"] },
    switch: { title: "开关 Switch", categories: ["表单"] },
    "segmented-control": { title: "分段控件 SegmentedControl", categories: ["表单"] },
    "site-header": { title: "顶部导航 SiteHeader、跳到正文 SkipLink", categories: ["导航"] },
    "brand-logo": { title: "品牌标志 BrandLogo", categories: ["导航"] },
    "mega-menu": { title: "下拉大菜单 MegaMenu", categories: ["导航"] },
    "mobile-menu": { title: "移动端菜单 MobileMenu", categories: ["导航"] },
    "site-footer": { title: "页脚 SiteFooter", categories: ["导航"] },
    breadcrumb: { title: "面包屑 Breadcrumb", categories: ["导航"] },
    tabs: { title: "标签页 Tabs", categories: ["导航"] },
    "side-nav": { title: "侧边目录 SideNav", categories: ["导航"] },
    toc: { title: "页内目录 Toc", categories: ["导航"] },
    pagination: { title: "分页 Pagination", categories: ["导航"] },
    "prev-next": { title: "上下篇 PrevNext", categories: ["导航"] },
    "back-to-top": { title: "回到顶部 BackToTop", categories: ["导航"] },
    avatar: { title: "头像 Avatar", categories: ["展示"] },
    "avatar-group": { title: "头像组 AvatarGroup", categories: ["展示"] },
    tag: { title: "标签 Tag", categories: ["展示"] },
    accordion: { title: "折叠面板 Accordion", categories: ["展示"] },
    "device-frame": { title: "设备框 DeviceFrame", categories: ["展示"] },
    quote: { title: "引用 Quote", categories: ["展示"] },
    "code-block": { title: "代码块 CodeBlock", categories: ["展示"] },
    "announcement-bar": { title: "公告条 AnnouncementBar", categories: ["营销"] },
    "section-heading": { title: "区块标题 SectionHeading", categories: ["营销"] },
    "feature-card": { title: "功能卡片 FeatureCard", categories: ["营销"] },
    "check-item": { title: "要点 CheckItem", categories: ["营销"] },
    "step-cards": { title: "步骤卡片 StepCards", categories: ["营销"] },
    "stat-highlights": { title: "数据亮点 StatHighlights", categories: ["营销"] },
    "logo-wall": { title: "合作标志墙 LogoWall", categories: ["营销"] },
    testimonial: { title: "客户评价 Testimonial", categories: ["营销"] },
    tooltip: { title: "文字提示 Tooltip", categories: ["反馈"] },
    spinner: { title: "加载图标 Spinner", categories: ["反馈"] },
    "status-icon": { title: "状态图标 StatusIcon", categories: ["反馈"] },
  },
  theme: {
    platform: "web",
    target: "src/ui-theme.css",
    docs: '在全局 CSS 里，写在 @import "tailwindcss" 之后：@import "./ui-theme.css";',
  },
} satisfies RegistryConfig<Category>;
