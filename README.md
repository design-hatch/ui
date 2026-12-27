# ui

design-hatch 的组件代码。设计在 [workspace](https://github.com/design-hatch/workspace) 仓库，这里把它写成各端能直接用的源码，不放任何业务内容。

| 端       | 组件               | 整页布局      |
| -------- | ------------------ | ------------- |
| 移动端   | 设计稿里的都写好了 | 98 屏都拼好了 |
| 管理后台 | 设计稿里的都写好了 | 71 屏都拼好了 |
| 网站     | 设计稿里的都写好了 | 49 屏都拼好了 |

都还没在正式项目里用过。管理后台在空的 Vite 项目里、网站在空的 Next.js 项目里试装过，见“装进项目”。

## 目录

```text
packages/tokens/            设计变量：从 workspace 同步 tokens.json，生成各端主题
packages/registry-builder/  把组件源码生成安装清单，在本机试装
registry/mobile/            移动端组件源码，React Native + NativeWind
registry/admin/             管理后台组件源码，React + Tailwind CSS，行为用 Base UI
registry/web/               网站组件源码，React + Tailwind CSS，能在服务端渲染，行为用 Base UI
r/                          由源码生成的安装清单，要提交，不手改
apps/showcase-mobile/       移动端的展示应用，对照设计稿用
apps/showcase-admin/        管理后台的展示应用，在浏览器里看
apps/showcase-web/          网站的展示应用，在浏览器里看
test/                       针对整个仓库的检查，例如不留 JS 文件；也放组件里不依赖界面的逻辑的测试
```

各目录里面：

- 两个包的结构相同：`src/` 是逻辑，`scripts/` 是命令入口，`test/` 是测试。`packages/tokens` 另有 `design/`（同步来的变量和它取自哪个设计提交）和 `dist/`（生成的主题）。
- `registry/<端>/ui/` 里的文件都会装进项目，平铺，一个组件一个文件；`registry.ts` 是这个端的清单配置，登记对外的组件（标题和分类）和允许的依赖。分类用设计稿组件库的页面名，不为它另建子目录。
- 移动端展示应用的代码在 `src/`，有三个入口。“组件”逐个看各种样子，示例在 `src/demos/`，文件和组件同名，只导出一个组件；对外的组件都要有示例，`pnpm check` 会查；目录按 `registry.ts` 的分类和登记的顺序排，新增时不用改别的文件。“页面”照 workspace 的 `mobile-layouts.pen` 拼成整屏，写在 `src/layouts/`，做法见下面的“展示应用里的页面”。“应用”把页面连成一个能走通的示例应用，打开前可以换品牌色，选从哪开始和网络情形，入口在 `src/sample-entry.tsx`。`src/app/` 是 `expo-router` 的路由，只管换页和传数据。`plugins/` 是改原生工程的 Expo 配置插件。应用图标是 `assets/icon.png` 和 `assets/icon-foreground.png`（Android 用，透明底），照 workspace 的 `foundations/logos/brand/` 画，商标或品牌色变了要重做。
- 管理后台的展示应用是 Vite + React，分法和移动端相同：`src/demos/` 放示例，`src/layouts/` 放页面，照 workspace 的 `admin-layouts.pen` 拼；`src/samples/` 是示例数据。外壳用的就是这里的侧边菜单和顶部栏。
- 网站的展示应用也是 Vite + React，分法相同，页面照 `web-layouts.pen` 拼。`src/layouts/blocks/` 放几页都会用到的区块，例如首屏、常见问题；`src/layouts/section.tsx` 是区块的留白和白色面板。外壳用的就是这里的顶部导航。
- 类型检查的选项写在根目录：`tsconfig.base.json` 是各处共用的，`tsconfig.node.json` 给由 Node 直接运行的脚本和测试用，各目录自己的 `tsconfig.json` 继承其中一份。

桌面端按 `registry/<端>/` 增加，样式定稿以后再写：建好 `ui/` 和 `registry.ts`，`pnpm build` 会生成 `r/<端>/`，展示应用放在 `apps/showcase-<端>/`。各端组件各自实现，互相不引用，不为了统一牺牲操作习惯。

## 组件进度

### 移动端

| 组件                                                | 文件                         | 状态 |
| --------------------------------------------------- | ---------------------------- | ---- |
| 按钮 Button                                         | `button.tsx`                 | 完成 |
| 图标按钮 IconButton                                 | `icon-button.tsx`            | 完成 |
| 悬浮按钮 Fab                                        | `fab.tsx`                    | 完成 |
| 第三方登录按钮 SocialLoginButton                    | `social-login-button.tsx`    | 完成 |
| 第三方标志 SocialLogo                               | `social-logo.tsx`            | 完成 |
| 支付方式标志 PaymentLogo                            | `payment-logo.tsx`           | 完成 |
| 品牌标志 BrandLogo                                  | `brand-logo.tsx`             | 完成 |
| 链接 Link                                           | `link.tsx`                   | 完成 |
| 文本框 TextField                                    | `text-field.tsx`             | 完成 |
| 多行文本 TextArea                                   | `text-area.tsx`              | 完成 |
| 搜索框 SearchField                                  | `search-field.tsx`           | 完成 |
| 密码框 PasswordField                                | `password-field.tsx`         | 完成 |
| 验证码 OtpField                                     | `otp-field.tsx`              | 完成 |
| 数字步进器 Stepper                                  | `stepper.tsx`                | 完成 |
| 复选 Checkbox                                       | `checkbox.tsx`               | 完成 |
| 单选 Radio                                          | `radio.tsx`                  | 完成 |
| 开关 Switch                                         | `switch.tsx`                 | 完成 |
| 滑块 Slider                                         | `slider.tsx`                 | 完成 |
| 分段控件 SegmentedControl                           | `segmented-control.tsx`      | 完成 |
| 评分 Rating、评分展示 RatingSummary                 | `rating.tsx`                 | 完成 |
| 选择框 SelectField                                  | `select-field.tsx`           | 完成 |
| 选择器 Picker                                       | `picker.tsx`                 | 完成 |
| 日历 Calendar                                       | `calendar.tsx`               | 完成 |
| 快选日期 QuickDate                                  | `quick-date.tsx`             | 完成 |
| 图片上传 ImageUpload                                | `image-upload.tsx`           | 完成 |
| 文件上传 FileUpload                                 | `file-upload.tsx`            | 完成 |
| 头像上传 AvatarUpload                               | `avatar-upload.tsx`          | 完成 |
| 裁剪框 CropFrame                                    | `crop-frame.tsx`             | 完成 |
| 顶部栏 TopBar                                       | `top-bar.tsx`                | 完成 |
| 底部标签栏 TabBar                                   | `tab-bar.tsx`                | 完成 |
| 底部操作栏 BottomBar                                | `bottom-bar.tsx`             | 完成 |
| 标签页 Tabs                                         | `tabs.tsx`                   | 完成 |
| 分页指示器 PageIndicator                            | `page-indicator.tsx`         | 完成 |
| 步骤条 Steps                                        | `steps.tsx`                  | 完成 |
| 侧边抽屉 Drawer                                     | `drawer.tsx`                 | 完成 |
| 宫格入口 EntryGrid                                  | `entry-grid.tsx`             | 完成 |
| 列表项 ListItem、列表分组 ListGroup、分割线 Divider | `list.tsx`                   | 完成 |
| 图文列表项 PhotoItem                                | `photo-item.tsx`             | 完成 |
| 图文卡片 PhotoCard                                  | `photo-card.tsx`             | 完成 |
| 通栏列表 FlatList                                   | `flat-list.tsx`              | 完成 |
| 区块标题 SectionHeader                              | `section-header.tsx`         | 完成 |
| 下拉刷新 PullRefresh                                | `pull-refresh.tsx`           | 完成 |
| 上拉加载 LoadMore                                   | `load-more.tsx`              | 完成 |
| 左滑操作 SwipeAction                                | `swipe-action.tsx`           | 完成 |
| 长按菜单 ContextMenu                                | `context-menu.tsx`           | 完成 |
| 索引条 IndexBar                                     | `index-bar.tsx`              | 完成 |
| 下拉筛选 FilterDropdown                             | `filter-dropdown.tsx`        | 完成 |
| 头像 Avatar、头像组 AvatarGroup                     | `avatar.tsx`                 | 完成 |
| 标签 Tag                                            | `tag.tsx`                    | 完成 |
| 筛选标签 Chip                                       | `chip.tsx`                   | 完成 |
| 徽标 Badge                                          | `badge.tsx`                  | 完成 |
| 图片 Image                                          | `image.tsx`                  | 完成 |
| 统计数值 Stat、统计组 StatGroup                     | `stat.tsx`                   | 完成 |
| 描述列表 DescriptionList                            | `description-list.tsx`       | 完成 |
| 卡片 Card                                           | `card.tsx`                   | 完成 |
| 轮播 Carousel                                       | `carousel.tsx`               | 完成 |
| 折叠面板 Accordion                                  | `accordion.tsx`              | 完成 |
| 时间线 Timeline                                     | `timeline.tsx`               | 完成 |
| 轻提示 Toast                                        | `toast.tsx`                  | 完成 |
| 横幅 Banner                                         | `banner.tsx`                 | 完成 |
| 对话框 Dialog                                       | `dialog.tsx`                 | 完成 |
| 气泡提示 Tooltip                                    | `tooltip.tsx`                | 完成 |
| 进度条 ProgressBar                                  | `progress-bar.tsx`           | 完成 |
| 环形进度 ProgressRing                               | `progress-ring.tsx`          | 完成 |
| 状态图标 StatusIcon                                 | `status-icon.tsx`            | 完成 |
| 底部弹层 BottomSheet                                | `bottom-sheet.tsx`           | 完成 |
| 操作菜单 ActionSheet                                | `action-sheet.tsx`           | 完成 |
| 加载图标 Spinner、加载 Loading                      | `spinner.tsx`、`loading.tsx` | 完成 |
| 骨架屏 Skeleton                                     | `skeleton.tsx`               | 完成 |
| 整页状态 PageState                                  | `page-state.tsx`             | 完成 |
| 权限说明 PermissionSheet                            | `permission-sheet.tsx`       | 完成 |
| 权限提示条 PermissionNotice                         | `permission-notice.tsx`      | 完成 |
| 权限项 PermissionItem                               | `permission-item.tsx`        | 完成 |
| 消息气泡 MessageBubble                              | `message-bubble.tsx`         | 完成 |
| 消息输入栏 MessageInput                             | `message-input.tsx`          | 完成 |
| 会话提示 ChatNotice                                 | `chat-notice.tsx`            | 完成 |
| 扫码框 ScanFrame                                    | `scan-frame.tsx`             | 完成 |
| 扫码工具 ScanTool                                   | `scan-tool.tsx`              | 完成 |
| 地图 MapView                                        | `map-view.tsx`               | 完成 |
| 地图标记 MapMarker                                  | `map-marker.tsx`             | 完成 |
| 定位按钮 LocateButton                               | `locate-button.tsx`          | 完成 |
| 地点卡片 PlaceCard                                  | `place-card.tsx`             | 完成 |
| 评论项 CommentItem                                  | `comment-item.tsx`           | 完成 |

已在 iOS 和 Android 模拟器上检查过，也用真机（iPhone 12 Pro Max、Galaxy S24）检查过。宽屏和窄屏只在模拟器上检查过：iPhone Duo 的外屏和内屏，Android 的 320、700 和 950 宽。

“第三方标志 SocialLogo”只带微信：`WechatLogo` 可以传给第三方登录按钮的 `logo`，也可以传给列表项的 `icon`。Apple 的标志不收：它的[设计资源](https://developer.apple.com/design/resources/)协议只许用来画界面稿，不许放进软件，设计稿里也只画占位图形；Apple 登录用系统提供的按钮，Expo 项目用 `expo-apple-authentication`，写法见展示应用的第三方登录按钮示例。其他平台由项目按官方文件做好传进来，几个项目都要用时，先在 workspace 登记官方文件和规则，再加到这里。

“支付方式标志 PaymentLogo”带微信支付、支付宝，传给列表项的 `leading`，分割线用 `inset-avatar`，只放项目已经接通的几种。支付宝的标志带渐变，画不成矢量，安装清单又只能装文本，所以把官方的图缩到显示大小的 4 倍，写成 base64 放在 `payment-logo-images.ts`。

银联、云闪付和 Apple Pay 的标志不收，由项目接通以后自己取得官方文件，按宽 40 以内传给 `leading`：银联和云闪付的标识要有银联的[书面授权](https://cn.unionpay.com/upowhtml/cn/templates/websiteTerms/websiteTerms.html)才能用；Apple 的素材不许随源码分发，标志从 [Apple Pay 营销指南](https://developer.apple.com/apple-pay/marketing/)下载。

“品牌标志 BrandLogo”是共享库默认的商标，只用来占位。项目装好以后，把 `brand-logo.tsx` 换成自己的商标。

选图、选文件、裁图、相机和扫码识别、地图、定位、系统权限都由项目负责，组件只管界面，不带这些原生依赖。

Android 上“下拉到可以松手、左滑过一半”的震动，设计稿写的是 `GESTURE_THRESHOLD_ACTIVATE`，`expo-haptics` 没有这一种，用了相近的 `GESTURE_START`。

### 管理后台

设计稿里的 103 个都写好了：

| 分类 | 组件                                               | 文件                       |
| ---- | -------------------------------------------------- | -------------------------- |
| 基础 | 按钮 Button                                        | `button.tsx`               |
| 基础 | 图标按钮 IconButton                                | `icon-button.tsx`          |
| 基础 | 分割线 Divider                                     | `divider.tsx`              |
| 基础 | 快捷键 Kbd                                         | `kbd.tsx`                  |
| 基础 | 品牌标志 BrandLogo                                 | `brand-logo.tsx`           |
| 基础 | 按钮组 ButtonGroup、按钮带下拉 SplitButton         | `button-group.tsx`         |
| 基础 | 链接 Link                                          | `link.tsx`                 |
| 基础 | 支付方式标志 PaymentLogo                           | `payment-logo.tsx`         |
| 表单 | 文本框 TextField                                   | `text-field.tsx`           |
| 表单 | 表单项 FormItem                                    | `form-item.tsx`            |
| 表单 | 多行文本 TextArea                                  | `text-area.tsx`            |
| 表单 | 搜索框 SearchField                                 | `search-field.tsx`         |
| 表单 | 复选 Checkbox                                      | `checkbox.tsx`             |
| 表单 | 开关 Switch                                        | `switch.tsx`               |
| 表单 | 下拉选择 SelectField、选择面板 SelectPanel         | `select-field.tsx`         |
| 表单 | 密码框 PasswordField                               | `password-field.tsx`       |
| 表单 | 密码强度 PasswordStrength                          | `password-strength.tsx`    |
| 表单 | 数字框 NumberField                                 | `number-field.tsx`         |
| 表单 | 验证码 OtpField                                    | `otp-field.tsx`            |
| 表单 | 单选 Radio、RadioGroup                             | `radio.tsx`                |
| 表单 | 选项卡片 OptionCard                                | `option-card.tsx`          |
| 表单 | 滑块 Slider                                        | `slider.tsx`               |
| 表单 | 分段控件 SegmentedControl                          | `segmented-control.tsx`    |
| 表单 | 多选 MultiSelect                                   | `multi-select.tsx`         |
| 表单 | 标签输入 TagInput                                  | `tag-input.tsx`            |
| 表单 | 级联选择 CascaderField、级联面板 CascaderPanel     | `cascader-panel.tsx`       |
| 表单 | 树选择 TreeSelectField、树选择面板 TreeSelectPanel | `tree-select-panel.tsx`    |
| 表单 | 穿梭框 Transfer                                    | `transfer.tsx`             |
| 表单 | 日期面板 DatePanel                                 | `date-panel.tsx`           |
| 表单 | 日期框 DateField                                   | `date-field.tsx`           |
| 表单 | 图片上传 ImageUpload                               | `image-upload.tsx`         |
| 表单 | 文件上传 FileUpload、UploadFileList                | `file-upload.tsx`          |
| 表单 | 拖拽上传 DropZone                                  | `drop-zone.tsx`            |
| 表单 | 头像上传 AvatarUpload                              | `avatar-upload.tsx`        |
| 表单 | 导入结果 ImportResult                              | `import-result.tsx`        |
| 表单 | 颜色面板 ColorPanel                                | `color-panel.tsx`          |
| 表单 | 颜色框 ColorField                                  | `color-field.tsx`          |
| 表单 | 富文本 RichTextEditor                              | `rich-text-editor.tsx`     |
| 表单 | 代码编辑 CodeEditor                                | `code-editor.tsx`          |
| 导航 | 组织切换 OrgSwitcher                               | `org-switcher.tsx`         |
| 导航 | 侧边菜单 SideMenu                                  | `side-menu.tsx`            |
| 导航 | 面包屑 Breadcrumb                                  | `breadcrumb.tsx`           |
| 导航 | 顶部栏 TopBar                                      | `top-bar.tsx`              |
| 导航 | 分页 Pagination                                    | `pagination.tsx`           |
| 导航 | 下拉菜单 DropdownMenu                              | `dropdown-menu.tsx`        |
| 导航 | 页头 PageHeader                                    | `page-header.tsx`          |
| 导航 | 标签页 Tabs                                        | `tabs.tsx`                 |
| 导航 | 多页签 PageTabs                                    | `page-tabs.tsx`            |
| 导航 | 步骤条 Steps                                       | `steps.tsx`                |
| 导航 | 锚点 Anchor                                        | `anchor.tsx`               |
| 导航 | 命令面板 CommandPalette                            | `command-palette.tsx`      |
| 表格 | 表格 Table                                         | `table.tsx`                |
| 表格 | 单元格 NameCell、PersonCell 等                     | `table-cells.tsx`          |
| 表格 | 表格工具栏 TableToolbar                            | `table-toolbar.tsx`        |
| 表格 | 批量操作栏 BulkActionBar                           | `bulk-action-bar.tsx`      |
| 表格 | 筛选条件栏 FilterBar                               | `filter-bar.tsx`           |
| 表格 | 视图栏 ViewBar                                     | `view-bar.tsx`             |
| 表格 | 列设置面板 ColumnSettings                          | `column-settings.tsx`      |
| 表格 | 表头菜单 HeaderMenu                                | `header-menu.tsx`          |
| 表格 | 高级筛选面板 FilterBuilder                         | `filter-builder.tsx`       |
| 展示 | 头像 Avatar                                        | `avatar.tsx`               |
| 展示 | 标签 Tag                                           | `tag.tsx`                  |
| 展示 | 徽标 Badge                                         | `badge.tsx`                |
| 展示 | 状态点 StatusDot                                   | `status-dot.tsx`           |
| 展示 | 头像组 AvatarGroup                                 | `avatar-group.tsx`         |
| 展示 | 卡片 Card                                          | `card.tsx`                 |
| 展示 | 对象卡片 ObjectCard                                | `object-card.tsx`          |
| 展示 | 描述列表 DescriptionList                           | `description-list.tsx`     |
| 展示 | 折叠面板 Accordion                                 | `accordion.tsx`            |
| 展示 | 时间线 Timeline                                    | `timeline.tsx`             |
| 展示 | 操作记录 ActivityItem                              | `activity-item.tsx`        |
| 展示 | 列表项 ListItem                                    | `list-item.tsx`            |
| 展示 | 树 Tree                                            | `tree.tsx`                 |
| 展示 | 看板卡片 KanbanCard                                | `kanban-card.tsx`          |
| 展示 | 看板列头 KanbanColumnHeader                        | `kanban-column-header.tsx` |
| 展示 | 日程块 CalendarEvent                               | `calendar-event.tsx`       |
| 展示 | 月视图日期格 MonthDayCell                          | `month-day-cell.tsx`       |
| 图表 | 图例 Legend                                        | `legend.tsx`               |
| 图表 | 图表提示框 ChartTooltip                            | `chart-tooltip.tsx`        |
| 图表 | 统计卡 StatCard                                    | `stat-card.tsx`            |
| 图表 | 折线图 LineChart                                   | `line-chart.tsx`           |
| 图表 | 面积图 AreaChart                                   | `area-chart.tsx`           |
| 图表 | 柱状图 BarChart                                    | `bar-chart.tsx`            |
| 图表 | 环形图 DonutChart                                  | `donut-chart.tsx`          |
| 图表 | 漏斗图 FunnelChart                                 | `funnel-chart.tsx`         |
| 图表 | 热力图 HeatmapChart                                | `heatmap-chart.tsx`        |
| 反馈 | 轻提示 Toast                                       | `toast.tsx`                |
| 反馈 | 对话框 Dialog                                      | `dialog.tsx`               |
| 反馈 | 二次确认 ConfirmDialog                             | `confirm-dialog.tsx`       |
| 反馈 | 文字提示 Tooltip                                   | `tooltip.tsx`              |
| 反馈 | 加载图标 Spinner                                   | `spinner.tsx`              |
| 反馈 | 状态图标 StatusIcon                                | `status-icon.tsx`          |
| 反馈 | 空状态 EmptyState                                  | `empty-state.tsx`          |
| 反馈 | 通知 Notification                                  | `notification.tsx`         |
| 反馈 | 横幅 Banner                                        | `banner.tsx`               |
| 反馈 | 气泡确认 Popconfirm                                | `popconfirm.tsx`           |
| 反馈 | 抽屉 Drawer                                        | `drawer.tsx`               |
| 反馈 | 气泡卡片 Popover                                   | `popover.tsx`              |
| 反馈 | 进度条 Progress                                    | `progress.tsx`             |
| 反馈 | 任务进度 TaskProgress                              | `task-progress.tsx`        |
| 反馈 | 骨架屏 Skeleton                                    | `skeleton.tsx`             |
| 反馈 | 整页状态 PageStatus                                | `page-status.tsx`          |
| 反馈 | 消息项 MessageItem                                 | `message-item.tsx`         |

- 只在 Chrome 里检查过，看过浅色、深色和键盘操作。还没用读屏软件、真手机和别的浏览器试过。
- 表格只管怎么显示：排序、筛选、分页、树的下级数据和改完后的保存由页面或接口做，把这一页的数据传进来。列的拖动排序在列设置面板里，不在表头上。
- 下拉选择的搜索、密码框的显示和隐藏、级联面板、穿梭框和选时间的几列，用的是 Base UI 的预览版部件（`Select.FilterProvider`、`PasswordFieldPreview`、`ListboxPreview`），升级 Base UI 后先试一遍。
- 这几类组件会多带一些包，只装用到的：日期带 `react-day-picker`，折线、面积、柱状、环形图带 `recharts`，富文本带 Tiptap，代码编辑带 CodeMirror。富文本和代码编辑比较大，放在按需加载的页面里。
- 日期的值是不带时区的字符串：`2026-12-26`、`2026-12-26 14:30`、`2026-12`、`14:30`，换时区不会差一天。要存成时刻的，由项目自己换算。
- 上传组件只管选文件、检查格式和大小、显示进度和失败，真正的上传由项目做；头像的裁剪、大图的查看也由项目接。
- 富文本的值是 HTML 字符串，编辑时只留设计稿里有的格式。服务器存之前要自己再过滤一遍，不能只靠编辑器。
- 看板卡片和日程块只管样子，拖动由项目选库来接，`ref`、`style` 和事件直接写在卡片上。拖不了的人要有别的办法，例如菜单里的“移到某列”，见 `apps/showcase-admin/src/demos/kanban-card.tsx`。
- 图表没有入场动画：后台的数据常常刷新，每次都动会晃眼。
- 通知和轻提示是两个组件：轻提示说明刚才的操作结果，在顶部居中；通知是系统主动告诉用户的，在右上角，能带按钮。
- 登录标志、支付方式标志、品牌商标的规则和移动端相同。

### 网站

设计稿里的 71 个都写好了。品牌标志和要点是别的组件的子项，不算在内：

| 分类 | 组件                                       | 文件                    |
| ---- | ------------------------------------------ | ----------------------- |
| 基础 | 按钮 Button                                | `button.tsx`            |
| 基础 | 图标按钮 IconButton                        | `icon-button.tsx`       |
| 基础 | 链接 Link                                  | `link.tsx`              |
| 基础 | 功能图标 FeatureIcon                       | `feature-icon.tsx`      |
| 基础 | 分割线 Divider                             | `divider.tsx`           |
| 基础 | 支付方式标志 PaymentLogo                   | `payment-logo.tsx`      |
| 表单 | 复选 Checkbox                              | `checkbox.tsx`          |
| 表单 | 文本框 TextField                           | `text-field.tsx`        |
| 表单 | 多行文本 TextArea                          | `text-area.tsx`         |
| 表单 | 密码框 PasswordField                       | `password-field.tsx`    |
| 表单 | 搜索框 SearchField                         | `search-field.tsx`      |
| 表单 | 验证码 OtpField                            | `otp-field.tsx`         |
| 表单 | 订阅框 SubscribeField                      | `subscribe-field.tsx`   |
| 表单 | 下拉选择 SelectField、选择面板 SelectPanel | `select-field.tsx`      |
| 表单 | 开关 Switch                                | `switch.tsx`            |
| 表单 | 分段控件 SegmentedControl                  | `segmented-control.tsx` |
| 表单 | 单选 Radio                                 | `radio.tsx`             |
| 表单 | 选项卡片 ChoiceCard                        | `choice-card.tsx`       |
| 表单 | 文件上传 FileUpload                        | `file-upload.tsx`       |
| 导航 | 顶部导航 SiteHeader、跳到正文 SkipLink     | `site-header.tsx`       |
| 导航 | 品牌标志 BrandLogo                         | `brand-logo.tsx`        |
| 导航 | 下拉大菜单 MegaMenu                        | `mega-menu.tsx`         |
| 导航 | 移动端菜单 MobileMenu                      | `mobile-menu.tsx`       |
| 导航 | 页脚 SiteFooter                            | `site-footer.tsx`       |
| 导航 | 面包屑 Breadcrumb                          | `breadcrumb.tsx`        |
| 导航 | 标签页 Tabs                                | `tabs.tsx`              |
| 导航 | 侧边目录 SideNav                           | `side-nav.tsx`          |
| 导航 | 页内目录 Toc                               | `toc.tsx`               |
| 导航 | 分页 Pagination                            | `pagination.tsx`        |
| 导航 | 上下篇 PrevNext                            | `prev-next.tsx`         |
| 导航 | 回到顶部 BackToTop                         | `back-to-top.tsx`       |
| 展示 | 头像 Avatar                                | `avatar.tsx`            |
| 展示 | 头像组 AvatarGroup                         | `avatar-group.tsx`      |
| 展示 | 标签 Tag                                   | `tag.tsx`               |
| 展示 | 折叠面板 Accordion                         | `accordion.tsx`         |
| 展示 | 设备框 DeviceFrame                         | `device-frame.tsx`      |
| 展示 | 引用 Quote                                 | `quote.tsx`             |
| 展示 | 代码块 CodeBlock                           | `code-block.tsx`        |
| 展示 | 提示块 Callout                             | `callout.tsx`           |
| 展示 | 筛选标签 Chip、ChipGroup                   | `chip.tsx`              |
| 展示 | 内容卡片 ContentCard                       | `content-card.tsx`      |
| 展示 | 表格 Table                                 | `table.tsx`             |
| 展示 | 时间线 Timeline                            | `timeline.tsx`          |
| 展示 | 图片 Image                                 | `image.tsx`             |
| 展示 | 视频 Video                                 | `video.tsx`             |
| 展示 | 轮播 Carousel                              | `carousel.tsx`          |
| 营销 | 公告条 AnnouncementBar                     | `announcement-bar.tsx`  |
| 营销 | 区块标题 SectionHeading                    | `section-heading.tsx`   |
| 营销 | 功能卡片 FeatureCard                       | `feature-card.tsx`      |
| 营销 | 要点 CheckItem                             | `check-item.tsx`        |
| 营销 | 步骤卡片 StepCards                         | `step-cards.tsx`        |
| 营销 | 数据亮点 StatHighlights                    | `stat-highlights.tsx`   |
| 营销 | 合作标志墙 LogoWall                        | `logo-wall.tsx`         |
| 营销 | 客户评价 Testimonial                       | `testimonial.tsx`       |
| 营销 | 团队成员 TeamMember                        | `team-member.tsx`       |
| 营销 | 价格卡 PricingCard                         | `pricing-card.tsx`      |
| 营销 | 对比表 CompareTable                        | `compare-table.tsx`     |
| 营销 | 下载按钮 DownloadButton                    | `download-button.tsx`   |
| 营销 | 二维码 QrCode                              | `qr-code.tsx`           |
| 营销 | 倒计时 Countdown                           | `countdown.tsx`         |
| 反馈 | 文字提示 Tooltip                           | `tooltip.tsx`           |
| 反馈 | 加载图标 Spinner                           | `spinner.tsx`           |
| 反馈 | 状态图标 StatusIcon                        | `status-icon.tsx`       |
| 反馈 | 轻提示 Toast                               | `toast.tsx`             |
| 反馈 | 横幅 Banner                                | `banner.tsx`            |
| 反馈 | 对话框 Dialog                              | `dialog.tsx`            |
| 反馈 | 分享引导 ShareGuide                        | `share-guide.tsx`       |
| 反馈 | 加载 Loading                               | `loading.tsx`           |
| 反馈 | 骨架屏 Skeleton                            | `skeleton.tsx`          |
| 反馈 | 整页状态 PageState                         | `page-state.tsx`        |
| 反馈 | 进度条 ProgressBar                         | `progress-bar.tsx`      |
| 反馈 | 环形进度 ProgressRing                      | `progress-ring.tsx`     |
| 反馈 | Cookie 提示 CookieConsent                  | `cookie-consent.tsx`    |

其余的文件是几个组件共用的部件，不登记，跟着用到它们的组件一起装。

## 展示应用里的页面

组件示例用来看一个组件的各种样子，页面用来看它们拼在一起对不对，两边都留着。

- 名字和画板一致，写成 `<布局>_<状态>`，例如 `详情_图文详情 · 已报名`。`src/layouts/names.ts` 列出全部 98 个，`src/layouts/screens/` 每类布局一个文件，做好一屏就在那里加一行，目录里才能点开。
- 每个状态能单独打开，直接停在画板画的样子，和设计稿并排对照；从链接也能打开，例如 `ui-showcase://layout/框架_首次加载`，中文要先编码。
- “应用”里打开的示例应用是能走通的流程，路由在 `src/app/sample/`，用的是同一批页面：登录和退出，搜索、详情、报名、评论和收藏，消息和对话，资料、设置和帮助。还没接上的去处点了提示“这里还没做”。840 宽以上时，首页和活动详情、消息和对话左右并排：分栏在 `two-pane.tsx`，右栏打开了什么、折叠和展开时怎么在右栏和单独一页之间换，在 `details.tsx`。
- 示例应用里几页共用的内容在 `session.tsx`：登录没有、资料、收藏、报名、评论。要登录才能做的事都经过 `need`：没登录先去登录，登录完接着做刚才那件。从入口页打开一次就重新开始一次。
- 示例应用里假装连服务器的地方都用 `network.tsx` 的 `request`，打开就要内容的页面用 `useLoad`，不自己写等待。这样入口页选的“慢、断网、出错”对每一页都起作用。断网时同一件事试到第三次就连上，出错时再试一次就好。
- 示例应用能换的品牌色在 `brand-colors.ts`，加一套以后 `test/` 会检查对比度。边用边换靠 `brand.tsx` 的 `BrandScope`：只有它里面的内容变，“组件”和“页面”一直是默认的蓝色，才能和设计稿对照。NativeWind 默认把只声明一次的变量写成固定值，所以 `metro.config.ts` 里排除了品牌色阶；项目只在 CSS 里换肤的话不用这样配。
- 页面不引用路由，换页和数据都由外面传进来，包括“今天”和表单里填好的内容。数据的类型写在页面文件里。以后要放进安装清单，不用拆。
- 示例数据只由 `src/layouts/screens/` 和 `src/app/` 引用：几类布局共用的放 `src/layouts/sample-data.ts`，只有一类用的放在那一类的登记文件里。
- 提交类的回调没成功时返回原因，页面用横幅写出来，照 `sign-up.tsx` 的 `SignUpFailure`；抛出错误也要接住，不能让按钮停在加载。
- 会一直加载的长列表：通栏的用组件 `FlatList`；一条一张卡片的用 React Native 的 `FlatList`，照 `recommend.tsx`，要下拉刷新就在 `renderScrollComponent` 里换成 `PullRefresh`。
- 示例内容照抄设计稿，“今天”固定是 2026 年 12 月 23 日。只有日历上的小圆点跟着真实日期走。
- 照片从 workspace 的 `platforms/mobile/assets/photos/` 复制到 `assets/photos/`，用到哪张复制哪张。
- 拼页面时发现组件不够用，先看设计怎么写，再改组件，不在页面里另做一套。

上面说的是移动端。管理后台的命名、登记、不引用路由和示例数据的规矩都一样，`names.ts` 列出全部 71 个，另外这些：

- 地址是 `/layout/框架_侧边导航` 这样。链接由外面传进来的 `renderLink` 生成，要换一屏的用回调，在 `screens/` 里用 `use-go.ts`、`use-back.ts` 接上。换一屏整页都会重新打开，要留住的（例如现在是哪个组织）记在外面。
- 框架是 `admin-frame.tsx`，在 `screens/` 里用 `in-frame.tsx` 把一页放进去；登录这类没有菜单的用 `account-frame.tsx`。概览、表单这类整页滚动的，外面套 `page-body.tsx`；详情用 `detail-frame.tsx`，设置用 `settings-frame.tsx`；列表不套，表格自己滚动。
- 同一页在不同宽度下是同一份代码，不另做手机版。只换列数、间距的用 `md:`、`xl:`，要换一套内容的（表格换成卡片、按钮挪到底部）用 `use-screen.ts`：768 以下是手机，1280 以下是平板。手机上固定在底部的按钮用 `bottom-bar.tsx`，顶部栏的标题和返回由 `admin-frame.tsx` 按面包屑写，要写别的就传 `title`、`back`。填到一半的内容、搜索框和焦点，窗口变宽变窄时都不能丢。
- “窄屏适配”的 7 屏是别的屏在窄窗口里的样子。在宽窗口里打开时，正中放一个画板那么大的框，里面是同一个地址；窗口本来就窄时直接是页面，和设计稿对照就用画板的尺寸打开。
- 交给接口的操作都是没成功时返回原因，由 `use-submit.ts` 或 `attempt.ts` 接住，抛出错误也算。结果写在页面上的，要用 `use-here.ts` 看人还在不在：已经离开了就改用轻提示，也不再跳页。
- 填了一半要离开时问一声，都在 `leave-dialog.tsx`：弹窗和抽屉用 `useLeaveGuard`，换页面由路由拦下来再打开 `LeaveDialog`，接法见 `screens/guarded.tsx`。
- 整页的表单用 `form-page.tsx`，自动存草稿、检查出错和发布都在里面；字段和检查规则用 `use-form.tsx`、`form-check.ts`。弹窗里的表单用 `form-dialog.tsx`。
- 看板和日程的拖动用 `use-pointer-drag.ts`，没有另外装库；拖不了的人用卡片菜单里的“移到”，或者打开来改时间。
- 有两种“任务”：`task.ts`、`use-tasks.ts` 是看板上的；`task-store.ts`、`task-records.tsx` 是导入和导出的，进度走到哪里记在外面，换了页面还在。
- 导入只在浏览器里读 CSV 来核对，写法见 `csv.ts`、`import-check.ts`；xlsx 由接口解析。下载的 CSV 会处理好以 `=`、`+` 这类开头的字，用表格软件打开时不会当成公式。
- 列表的筛选、排序和页码变了会调 `onStateChange`，写不写进网址由项目定。
- 筛选、检查和时间的写法这些不依赖界面的，单独放一个 `.ts` 文件，在 `test/` 里有测试。
- 插画和照片从 workspace 的 `platforms/admin/assets/` 复制到 `src/assets/`，用到哪张复制哪张。

网站的手机、平板和桌面是同一个页面，靠断点换样子，所以 `names.ts` 里不分设备，一共 49 个。地址是 `/layout/响应式_首页` 这样；`/widths/响应式_首页` 把页面放进 375、768、1440 宽的框里看。做好一屏还要在 `sample-link.tsx` 里写上它的网址，别的页面里指向它的链接才点得开。

- 每一页都从 `site-page.tsx` 的 `SitePage` 开始，它带好了跳到正文、公告条、顶部导航和页脚；`footer={null}` 是没有页脚的页面。里面的品牌、菜单和页脚是示例，装进项目时换成自己的。首页 `home.tsx` 是把区块按顺序拼好的例子，内容也直接取自 `src/samples/`；其他页面的内容都由外面传进来。
- 几页都会用到的一块放 `src/layouts/blocks/`，例如首屏、常见问题、行动引导；只有一页用的写在那一页的文件里。一块外面都套 `section.tsx` 的 `Section`，上下留白和间隔由它给，`joined` 是紧跟着上一块、上面不再留白。
- 会提交的用 `use-submit.ts` 的 `useSubmit`：没成功时返回原因，抛出错误、连着点两下都接得住。要一项项填的表单用 `use-form.ts` 的 `useForm`：点了提交才检查，停到第一处没填好的，改了就不再标红，接口也能返回是哪一项不对；脚本接上之前点提交，不会把填的内容清空。邮箱、手机号、密码的检查都在 `form-check.ts`，每张表单自己的另放一个 `.ts` 文件，例如 `contact-check.ts`，在 `test/` 里有测试；测试由 Node 直接运行，所以它们引用时带着 `.ts`。
- 表单里的服务条款、隐私政策这类链接写 `external`，在新窗口打开，看完回来填的还在。
- 从服务端的页面传回调时，要传写了 `"use server"` 的函数。登录、注册这类成功以后要换页的，在里面用 `redirect()`，或者等它成功了再用路由跳转；`useSubmit` 两种都认得，换页以后表单会清空，按返回键回来能重新填。更新日志和站内搜索的“再看更多”要把取到的接在列表后面，列表得存在状态里，用一个写了 `"use client"` 的组件包着这一页。
- 登录、注册和找回密码套 `account-page.tsx`，输入框写 `on="auto"`：手机上直接放在页面上，平板起放进白色卡片。只留标志、没有导航的外壳是 `simple-page.tsx`。登录和找回密码都不能让人看出一个邮箱有没有注册过，接口返回的话也要注意。
- H5 从 `h5-page.tsx` 的 `H5Page` 开始，只有手机一种排法，电脑上收在中间；这一页要做的那一件事放进 `BottomBar`，一直停在底部。项目的 `global.css` 要照展示应用的写法给它留出 `scroll-padding-bottom`，正在写的字才不会被挡住。
- 整页没有正常内容时用 `status-page.tsx`，里面有页面不存在、没有权限和维护中，空状态直接用 `StatusPage`；服务出错要能重试，在 `server-error.tsx`。
- 要用状态的部分单独写成一个 `"use client"` 的小组件，例如 `contact-form.tsx`，页面本身留给服务端渲染。整页都跟着一个状态变的才整页写，例如价格页。
- 长文的正文直接写 `<h2>`、`<p>`、`<ul>`，外面套 `blocks/prose.tsx` 的 `Prose`，MDX 出来的内容也能用；后台富文本给的是一段 HTML，传给它的 `html`，不要自己再包一层 `<div>`，也要先在服务端过滤。标题写上 `id`，和页内目录一致。提示块、写明出处的引用、带复制的代码、列多的表格，放对应的组件。
- 分类、页码和搜的词写在网址里，页面只管收现在的值和生成网址的函数，返回和分享才对得上。
- 照片和插画从 workspace 的 `platforms/web/assets/` 复制到 `src/assets/`，用到哪张复制哪张。

## 约定

- 组件、变体和状态的英文名与设计稿一致。
- 用品牌色画的细线、小圆点，上面没有文字时用 `border-selected`，例如 `bg-ui-border-selected`，不用 `brand-solid`：它在深色下、换成亮的品牌色以后都太淡。
- 颜色、圆角、字号、影子只用主题里的类名，不写死数值。只有第三方标志和支付方式标志例外，颜色照官方文件写死，在 `registry.ts` 里标上 `officialColors`。类名都带 `ui-` 前缀，例如 `color-brand-solid` 对应 `bg-ui-brand-solid`、`radius-xl` 对应 `rounded-ui-xl`，这样装进已有项目时不会和它的主题重名。间距和字重直接用 Tailwind 自带的，数值相同。
- 不能写类名的地方（SVG、占位文字）用 `useColor("brand-text")` 取色。
- `Svg` 的宽高写整数：它会去掉小数，带 `viewBox` 时里面的图会跟着缩小。算出来有小数就用 `Math.ceil` 往上取整。
- 字号固定，不跟随系统的字号设置：文字和输入框都从 `text.tsx` 引入，在那里统一关掉缩放。
- 高度写成最小高度，文字换行时跟着长高。
- 左右边距不写死 16，用 `use-sides.ts` 的 `useSides(16)`：600 宽以上时内容最宽 560 并居中，左右有安全区时也让开。滚动的页面写在 `contentContainerStyle` 里，两边的空处才滚得动。宽度用 `useSafeAreaFrame()` 取，不用 `useWindowDimensions()`，放进并排的一栏时才对；盖住整个屏幕的弹层相反。
- 传进组件的 `className` 只用来排布，例如 `flex-1`。
- 会按内容定宽的组件（例如带 `self-start` 的按钮）里面不写竖着的 `grow`：放在滚动页面里会把高度撑得很高。要居中就在外层写 `justify-center`。
- `registry/*/ui/` 里的文件不以注释开头：安装时会去掉第一条语句前面的注释，整个文件的说明写在它后面。
- 组件能用的依赖登记在 `registry/mobile/registry.ts` 的 `peers` 里，要加新的先在那里登记。
- 动效：按下和选中只换颜色，写类名 `transition-colors duration-100`，按下时叠一层的用 `press-layer.tsx`，时有时无的底色用 `fade-layer.tsx`；其他的用 `motion.ts` 里的时长和缓动，不另写数值。`withTiming` 会自动跟随“减弱动态效果”，循环的动画要自己停。
- 底部标签栏换页的过渡用 `tab-bar.tsx` 里的 `TabPages`，它只管几页之间怎么换，页面由项目自己画。用导航库管页面的项目不用它，在导航库里按 workspace 动效表的数值配。
- 点底部标签栏先判断能不能换，再换：要先登录这类条件写在 `onValueChange` 里，不满足就不改 `value`，选中的底色和页面都不会动。用导航库的，在 `tabPress` 里判断并拦下，不要等页面打开了再退回去。
- 盖住整个屏幕的（弹层、对话框、抽屉、菜单）都放进 `overlay.tsx`，不直接用 `Modal`：iOS 上一个还没收完时另一个弹不出来，由它排队。要叠在开着的弹层上面，就写在那个弹层里面。震动只用 `haptics.ts` 里列出的几种时机。
- 能传 `autoFocus` 的输入组件，先用 `keyboard.ts` 的 `useAutoFocus` 接住，再传给 `TextInput`：Android 的浮层刚出现时弹不出键盘，要等一下。
- `Animated.View` 不认类名：动画写在它的 `style` 里，样式写在它里面的 `View` 上。
- 读屏的状态用 `lib.ts` 的 `spokenState`：iOS 上 React Native 会把“忙碌”“展开”和复选、单选念成英文。
- 影子会变没的地方要写 `shadow-none`：直接去掉影子的类名会让里面的内容重新挂载，过渡会断，输入框会失去焦点。
- 不用 `transition-colors` 在“没有底色”和“有底色”之间过渡，`bg-transparent` 和 `/0` 也不行：iOS 会从透明的黑色开始，中间闪一下灰色。描边也一样，会先闪一下黑色，所以描边一直写着，不要时换成和底色相同的颜色。
- Android 上，会从没有底色变成有底色的圆角 `View` 要加 `collapsable={false}`，不然变过去时圆角会丢；底色放在 `fade-layer.tsx` 里的不用加。不要用 `text-transparent`，它在那里等于没设颜色，会显示成黑色。
- 日期用 `date.ts` 计算：按手机时区的年、月、日来，不加减毫秒，有夏令时的地方一天不一定是 24 小时。
- 列表条目用 `row-actions.tsx` 的 `useRowActions` 接住左滑、长按的操作，读屏才用得到。
- 脚本和配置都用 TypeScript，由 Node 直接运行，不加 JS 文件，`pnpm check` 会拦住。Node 只是把类型去掉，所以不用 `enum` 这类要编译的写法。`postcss.config.json` 是例外：Expo 不认 TS 写的 PostCSS 配置，内容又只是数据，所以写成 JSON。

管理后台另外这些：

- 焦点、键盘和浮层的行为用 Base UI，不自己写。动效和键盘操作的规则见 workspace 的 `platforms/admin/README.md`。
- 浮层出现和离开的动效用 `transitions.ts` 里的几种，不另写时长和缓动。移动和放大写在 `motion-safe:` 里，打开“减弱动态效果”时只剩淡入淡出。
- 悬停和按下用 `lib.ts` 的 `layer`、`layerHover` 叠一层；键盘焦点用 `focusOuter`、`focusInner`。
- 会跳转的地方用 `nav-link.tsx` 的 `NavLink`，不写 `<a>`，也不引用路由库。
- 按钮点完会消失或换位置时，要写明焦点去哪里，不然键盘用户会回到页面开头。例子见 `side-menu.tsx`、`confirm-dialog.tsx` 的 `focusAfterConfirm`、`dialog.tsx` 和 `drawer.tsx` 的 `focusAfterClose`。
- 只在悬停时出现的操作，键盘停到那里时也要出现；触屏没有悬停，要一直露着。
- 卡片、列表项这类整块能点的，用 `action-target.tsx` 的 `ActionTarget`，不在按钮或链接里再套按钮。
- 横幅、任务进度这类整块会消失的，用 `focus-return.ts` 把焦点放回去。
- 复选、单选和选项卡片都用 `choice-item.tsx` 的 `ChoiceItem` 隔开，读屏才会念每一项自己的文字；几个复选放进一个表单项时，外面再套一层 `role="group"`。
- 全局快捷键用 `use-shortcut.ts`。回车保存、Esc 取消这类按键，先用 `lib.ts` 的 `isComposing` 让开拼音输入。
- 富文本、代码编辑、颜色框这类不是输入框的控件，用 `field-proxy.tsx` 接到表单项，读屏才会念标题、说明和错误。
- 几种上传都用 `use-file-picker.tsx` 选文件；几种图表都用 `chart-parts.tsx` 的外框、配色和给读屏的表格，不各写一套。
- 能滚动的区域写上 `relative`，不然里面只给读屏念的文字会把整个页面撑高。
- 组件能用的依赖登记在 `registry/admin/registry.ts`：`dependencies` 会跟着组件装进项目，`peers` 由项目自己装。

网站另外这些：

- 页面多半由 Next.js 这类框架在服务端渲染，组件都要能在没有浏览器的环境里渲染，`apps/showcase-web/test/` 会查。用到状态、context 或 Base UI 的部件时，第一行写 `"use client"`；没用到的不写，服务端才能直接用。
- 图标和图片都传写好的，例如 `icon={<Play />}`、`image={<img … />}`，不传组件 `icon={Play}`：服务端的页面传不了函数。图标的大小由组件定，放进 `icon-slot.tsx` 的 `IconSlot`；图片这样传，项目才能换成自己的图片组件。
- 会跳转的地方用 `nav-link.tsx` 的 `NavLink`，不写 `<a>`，也不引用路由库。项目在最外层用一次 `LinkProvider` 换成路由库的链接，不逐个组件传。
- 宽度不同时的变化全部用断点写：`ui-tablet:` 是 768 起，`ui-desktop:` 是 1200 起，`max-ui-tablet:` 是手机。不用脚本判断窗口多宽，服务端不知道，页面会先错后对。两种宽度的内容差别大，就两份都写，用断点藏起一份。
- 整个网站左右对齐靠 `lib.ts` 的 `pageWidth`：导航、页脚和每个区块都用它。
- 行高用 `leading-ui-tight`、`snug`、`normal`、`relaxed`，大标题和长段落要写，其余跟着字号走。
- 键盘焦点用 `lib.ts` 的 `focusRing`（按钮、链接）、`focusEdge`（卡片、输入框）、`focusInner`（菜单项）；悬停和按下用 `layer`、`layerHover`。
- 动效用 `transitions.ts` 里的几种，移动和放大写在 `motion-safe:` 里。往下滚时内容不逐块淡入，数字不滚动计数。规则和键盘操作见 workspace 的 `platforms/web/README.md`。
- 输入框放在页面底色上用 `on="page"`，放在白色面板、对话框里用 `on="panel"`，不然看不出边界；手机上没有卡片、平板起才有的用 `on="auto"`。标题、说明和错误都用 `field.tsx`，读屏才会一起念。
- 轻提示的 `<Toaster />` 只放一个，放在路由和 `LinkProvider` 里面，不然带链接的提示会出错。
- 项目在 `html` 上写 `scroll-padding-top: 6rem`，从目录或带 `#` 的网址跳过来时，标题才不会被顶部导航挡住。写法见展示应用的 `global.css`。
- 表单控件的值用 `use-field-value.ts` 管，表单重置后回到最新的默认值。脚本接上之前访客已经填的、勾的要留着。提交时锁住整张表单，给每个控件传 `disabled`：只写 `<fieldset disabled>` 也点不动，但不会变灰。
- 能传任意内容的说明用 `<div>` 包，不用 `<p>`，里面才能放列表。
- 点了会整块消失的（横幅、公告条），用 `focus-return.ts` 把键盘焦点放回去。
- Cookie 提示写在 `SkipLink` 后面、顶部导航前面，读屏和键盘才会先碰到它；访客选了什么由项目记下来。
- 倒计时传服务端的时间 `now`，访客电脑的时间不准也没关系。页面有缓存时，`now` 要等页面打开后从接口取。
- 内容卡片、团队成员的图片用 `<Image ratio="fill">` 包一层，才有加载中和失败的样子。放图片的格子都写 `relative`，`next/image` 的 `fill` 才不会跑出去。
- 站内的安装包这类文件，链接要写 `download`，不然会被路由库当成页面打开。
- 表单控件在开、关 React Compiler 两种情况下都要测：开了以后，值没变时 React 不会重新渲染，表单重置后看到的和交上去的可能不一样。
- 收起来的内容留在页面里：菜单里的链接、折叠面板的答案，搜索引擎和浏览器的页内查找都要读得到。
- 压在照片、视频上的控件加 `dark` 类，悬停的颜色才会取深色主题里的那层白。
- 顶部导航 `SiteHeader`、公告条和页脚通栏放，不要包在限宽的容器里。每一页最前面放 `SkipLink`，正文写 `<main id="main" tabIndex={-1}>`。

## 常用命令

```bash
pnpm sync:tokens   # 从同级的 workspace 仓库取最新变量，记下设计提交
pnpm build         # 生成主题和安装清单
pnpm check         # 格式、生成结果是否最新、类型、测试
pnpm --filter @ui/showcase-admin dev   # 管理后台的展示应用，打开 http://localhost:5180
pnpm --filter @ui/showcase-web dev     # 网站的展示应用，打开 http://localhost:5190
pnpm --filter @ui/showcase-mobile ios
pnpm --filter @ui/showcase-mobile ios --device Jarvis --configuration Release --no-bundler   # 装到 iPhone 真机
pnpm --filter @ui/showcase-mobile android   # 需要 JDK 17，并设好 JAVA_HOME 和 ANDROID_HOME
ORG_GRADLE_PROJECT_reactNativeArchitectures=arm64-v8a pnpm --filter @ui/showcase-mobile android --device SM_S921U --variant release --no-bundler   # 装到 Android 真机
```

装到真机的命令里，`Jarvis` 和 `SM_S921U` 是手机的设备名，换成自己的。Android 的设备名看 `adb devices -l` 里 `model:` 后面那一段；第一次连接要先在手机上打开“USB 调试”，插上线后点“允许”，没点之前会显示 `unauthorized`。安装时手机可能弹出“Google Play 保护机制”，问要不要把应用发给 Google 检查，在手机上选一项才会继续装。命令最前面那一段是只编手机用的架构，不写会把四种都编一遍，编得更久。Release 版把代码打进应用，动画流畅度接近正式应用，用来看动效、手势和震动；它不需要 Metro，所以加 `--no-bundler`，装完就结束。改了代码要重新运行。加了带原生代码的依赖，也要重新运行上面的命令；改了 `app.json` 或 `plugins/`，先在 `apps/showcase-mobile` 里运行 `npx expo prebuild`，它会清空并重新生成 `ios/` 和 `android/`。想边改边看，就去掉后面两个参数，装 Debug 版，手机和电脑要在同一个 Wi-Fi。

改了变量以后：在 workspace 里导出 `tokens.json` 并提交，再到这里依次运行 `sync:tokens` 和 `build`。展示应用不会自动更新主题，要用 `expo start --clear` 重启。

## 装进项目

### 移动端

1. 项目里要有 NativeWind 5 和 `react-native-svg`。`react-native` 要 0.88.2 或更新：0.88.1 在 Android 15 以上，刚好放满的文字会少掉最后一个字。带动画、手势的组件还要用到 `react-native-reanimated`、`react-native-worklets`、`react-native-gesture-handler`、`react-native-safe-area-context` 和 `expo-haptics`；应用最外层套上 `GestureHandlerRootView` 和 `SafeAreaProvider`，用轻提示的话，在它们里面的最后放一个 `<Toaster />`。再在项目根目录建 `components.json`，已经有的只加 `registries`。不要运行 `shadcn init`，它不认 NativeWind 分开写的 `@import`，会报错：

   ```json
   {
     "style": "new-york",
     "tailwind": { "css": "src/global.css", "baseColor": "neutral" },
     "aliases": { "components": "@/components", "utils": "@/lib/utils" },
     "registries": {
       "@ui-mobile": {
         "url": "https://raw.githubusercontent.com/design-hatch/ui/main/r/mobile/{name}.json"
       }
     }
   }
   ```

   `css` 换成项目自己的全局 CSS。`@/` 要在 `tsconfig.json` 的 `paths` 里有对应，例如 `"@/*": ["./src/*"]`，组件就装到 `src/components/ui/`。

2. 安装，依赖的部件会自动带上：

   ```bash
   npx shadcn@4.24.1 add @ui-mobile/theme @ui-mobile/button
   ```

   用 pnpm 12 的话，安装可能以 `ERR_PNPM_IGNORED_BUILDS: @tailwindcss/oxide` 结尾。包已经装好了，它的安装脚本只在缺少现成的二进制文件时才有用。在 `pnpm-workspace.yaml` 里写明不运行，就不再报错：

   ```yaml
   allowBuilds:
     "@tailwindcss/oxide": false
   ```

3. 在全局 CSS 的最后引入 `ui-theme.css`，并把 `:root` 的 `font-size` 设为 16px。
4. 换肤：另建一个 CSS，覆盖 `--ui-palette-brand-50` 到 `--ui-palette-brand-950`，写在主题之后。黄、橙、浅绿这类亮的品牌色，按钮上的白字会看不清，还要再改四个：

   ```css
   :root {
     --color-ui-brand-solid: var(--ui-palette-brand-400);
     --color-ui-brand-solid-hover: var(--ui-palette-brand-300);
     --color-ui-brand-solid-pressed: var(--ui-palette-brand-500);
     --color-ui-brand-on-solid: var(--ui-palette-brand-950);
   }
   ```

   写在 `:root` 里，不加 `@media`，浅色和深色都生效。改完按 workspace 的 `foundations/README.md` 的“换肤”核对对比度；品牌色接近红、橙时，再看两处分不分得清：操作菜单里红色的危险操作和品牌色的“取消”，输入框的焦点边和出错边。

   深色的底色是略带蓝的灰，旁边是橙、黄这类暖色时看得出来，不影响使用。想去掉的话，把 `--ui-palette-neutral-0` 到 `--ui-palette-neutral-950` 换成深浅相同、不带颜色的灰；`--color-ui-bg-sunken`、`--color-ui-text-tertiary` 和 `--color-ui-text-disabled` 的深色是单独写的，也要一起换，再核对一遍对比度。

   改了主题或换肤的 CSS，界面没有变化是正常的：Metro 不跟踪 `@import` 进来的文件。重启 Metro，或者把全局 CSS 随便改一处再存。更新组件库以后也一样。

5. 项目有自己的 `Text`、`TextInput` 时，把装好的 `text.tsx` 改成转发，并保留 `allowFontScaling={false}`；有自己的震动封装时，`haptics.ts` 也可以改成转发。
6. 用左滑操作 `SwipeAction` 的话，在 `GestureHandlerRootView` 里的最前面放一个 `<PressCanceller />`。没有它，iOS 上刚打开应用时左滑一行，松手会同时打开这一行：

   ```tsx
   import { View } from "react-native";
   import { GestureDetector, useTapGesture } from "react-native-gesture-handler";

   /** 一个碰不到的空手势，一启动就在，手势库靠它才能在左滑开始后取消这一下点击 */
   function PressCanceller() {
     const tap = useTapGesture({});
     return (
       <GestureDetector gesture={tap}>
         <View collapsable={false} pointerEvents="none" style={{ position: "absolute" }} />
       </GestureDetector>
     );
   }
   ```

#### 导航和状态栏

用 `expo-router` 的项目，还有三个现成的文件，按需要装。组件不依赖它们，用别的导航库就不装前两个，照着写一份：

| 文件              | 用途                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| `use-leave-guard` | 离开前先问一声，或者正在提交时不让走。点返回、从左边缘右滑、按 Android 返回键都会拦下来，配合 `Dialog` 用          |
| `status-bar`      | 状态栏的字跟着明暗变；图铺到屏幕最上边的页面放一个 `PictureStatusBar`，换成白字。不要再用 `expo-status-bar` 的组件 |
| `use-scrolled`    | 内容滚过没有，传给 `TopBar` 的 `scrolled`。不依赖导航库                                                            |

```bash
npx shadcn@4.24.1 add @ui-mobile/use-leave-guard @ui-mobile/status-bar @ui-mobile/use-scrolled
```

最外层的导航这样配：

```tsx
<Stack
  screenOptions={{
    headerShown: false,
    statusBarStyle: useStatusBarStyle(),
    // iOS 26 起默认在哪里右滑都能返回，会抢走滑块、左滑操作的拖动，只认左边缘
    fullScreenGestureEnabled: false,
  }}
/>
```

页面怎么接这几个文件，照 `apps/showcase-mobile/src/app/sample/`。

#### 宽屏和折叠屏

组件自己会居中、让开左右的安全区。页面里自己写的内容，左右边距用 `useSides`，不写死 16：

```tsx
import { useSides } from "@/components/ui/use-sides";

<ScrollView contentContainerStyle={{ paddingVertical: 16, ...useSides(16) }}>
```

列表和详情并排由项目自己做，照 `apps/showcase-mobile/src/two-pane.tsx` 和 `pane.tsx`：每一栏用 `SafeAreaFrameContext` 和 `SafeAreaInsetsContext` 写明自己的宽和安全区，里面的组件就按这一栏排。

### 管理后台

下面的步骤在空的 Vite 8 项目里走过一遍，全部组件都装上，能通过类型检查和正式构建；npm 和 pnpm、TypeScript 5.9 到 7.1 都试过。Next.js 还没试过。

1. 项目里要有 React 19 和 Tailwind CSS 4，TypeScript 打开 `strict`，`lib` 写 ES2023 或更新；TypeScript 5 的 `lib` 还要有 `DOM.Iterable`。不支持 `exactOptionalPropertyTypes`。路径别名 `@/` 指向 `src/`，三处都要写，以 Vite 为例：

   | 写在哪里                             | 写什么                                                                          |
   | ------------------------------------ | ------------------------------------------------------------------------------- |
   | `tsconfig.json`、`tsconfig.app.json` | `compilerOptions` 里加 `"paths": { "@/*": ["./src/*"] }`                        |
   | `vite.config.ts`                     | `resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } }` |

   安装命令只看根目录的 `tsconfig.json`。那里漏写时不会报错，但组件会装进一个名字就叫 `@` 的文件夹。

2. 在根目录建 `components.json`，已经有的只加 `registries`。`css` 换成项目自己的全局 CSS：

   ```json
   {
     "style": "new-york",
     "rsc": false,
     "tsx": true,
     "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral" },
     "aliases": { "components": "@/components", "utils": "@/lib/utils" },
     "registries": {
       "@ui-admin": {
         "url": "https://raw.githubusercontent.com/design-hatch/ui/main/r/admin/{name}.json"
       }
     }
   }
   ```

3. 安装，依赖的部件和包会自动带上。组件装到 `src/components/ui/`，主题装到 `src/ui-theme.css`：

   ```bash
   npx shadcn@4.24.1 add @ui-admin/theme @ui-admin/button
   ```

4. 主题里的字体要由项目加载，不加载就用系统字体：

   ```bash
   npm install @fontsource/noto-sans-sc @fontsource/manrope @fontsource/jetbrains-mono
   ```

   再把全局 CSS 写成这样：

   ```css
   @import "tailwindcss";
   @import "./ui-theme.css";
   @import "@fontsource/noto-sans-sc/400.css";
   @import "@fontsource/noto-sans-sc/500.css";
   @import "@fontsource/noto-sans-sc/600.css";
   @import "@fontsource/manrope/400.css";
   @import "@fontsource/manrope/600.css";
   @import "@fontsource/jetbrains-mono/400.css";

   @layer base {
     html {
       font-family: var(--font-ui-sans);
       color: var(--color-ui-text-primary);
       background-color: var(--color-ui-bg-page);
     }
     /* Tailwind 4 默认不给按钮小手 */
     button:not(:disabled),
     [role="button"]:not([aria-disabled="true"]) {
       cursor: pointer;
     }
   }
   ```

5. 应用最外层套上 `TooltipProvider`。用轻提示的，在它后面放一个 `<Toaster />`；用通知的，再放一个 `<Notifier />`。
6. 深色看 `<html>` 上有没有 `dark` 类，要不要跟随系统由项目决定。跟随系统的写法如下，在渲染之前调用一次；要让人自己选的，照展示应用的 `src/theme.ts`：

   ```ts
   const system = matchMedia("(prefers-color-scheme: dark)");

   export function followSystem() {
     const apply = () => {
       document.documentElement.classList.toggle("dark", system.matches);
       // 滚动条这类浏览器自己画的，也跟着变
       document.documentElement.style.colorScheme = system.matches ? "dark" : "light";
     };
     apply();
     system.addEventListener("change", apply);
   }
   ```

7. 自己写的 `<form>` 加上 `noValidate`，错误才会显示在 `FormItem` 里，不会先弹出浏览器自己的提示。
8. 富文本、代码编辑和图表比较大，放进用 `lazy` 按需加载的页面，不拖慢首页。
9. 换肤和移动端相同，覆盖 `--ui-palette-brand-50` 到 `--ui-palette-brand-950`，写在主题之后。

#### 外框和路由

侧边菜单、顶部栏和面包屑里的链接默认是普通的 `<a>`，点了会整页刷新。用路由库的，把它的链接传给 `renderLink`。下面是最小的外框，用的是 React Router：内容放在带圆角的面板里，表格自己滚动，整页不滚动；窗口窄于 768 时，侧边菜单换成从左边滑出来的抽屉。

```tsx
import { FileText, House, Menu } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link, useLocation } from "react-router";
import { IconButton } from "@/components/ui/icon-button";
import { SideMenu, SideMenuDrawer, type SideMenuGroup } from "@/components/ui/side-menu";
import { TopBar } from "@/components/ui/top-bar";

const groups: SideMenuGroup[] = [
  {
    items: [
      { key: "/", label: "工作台", icon: House, href: "/" },
      { key: "/contents", label: "内容", icon: FileText, href: "/contents" },
    ],
  },
];

export function Shell({ title, children }: { title: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = {
    groups,
    current: pathname,
    renderLink: (href: string) => <Link to={href} />,
  };
  return (
    <div className="flex h-dvh">
      <div className="max-md:hidden">
        <SideMenu {...menu} collapsed={collapsed} onCollapsedChange={setCollapsed} />
      </div>
      <SideMenuDrawer {...menu} open={open} onOpenChange={setOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar>
          <IconButton
            icon={Menu}
            label="打开菜单"
            onClick={() => setOpen(true)}
            className="md:hidden"
          />
          <span className="truncate font-semibold">{title}</span>
        </TopBar>
        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden border-t border-ui-border-default bg-ui-bg-surface md:rounded-tl-ui-lg md:border-l">
          {children}
        </main>
      </div>
    </div>
  );
}
```

组织切换、全局搜索、消息和账号菜单都接好的完整外框，见 `apps/showcase-admin/src/layouts/admin-frame.tsx`。

#### 复制整页

71 屏页面不在安装清单里。想直接用某一屏，就从 `apps/showcase-admin/src/layouts/` 复制那个文件和它引用的同目录文件，再把用到的组件装上。`screens/` 里是给展示应用接示例数据和路由的，不用复制，照着它把页面接到自己的接口。另外要留意：

- `schedule-time.ts` 直接引了组件源码，把开头的 `../../../../registry/admin/ui/date.ts` 换成 `@/components/ui/date`。
- `admin-frame.tsx` 用到上一级的 `theme.ts`，一起复制。
- 同目录的引用有的带 `.ts` 后缀，`tsconfig` 里要有 `allowImportingTsExtensions`，Vite 新建的项目默认就开着。

#### 在手机上用

组件和页面都适配了窄屏，项目自己还要做两件事：

- `index.html` 里的 `viewport` 写成下面这样，页面才能让开刘海和底部横条，Android 弹出键盘时底部的按钮也不会被挡住：

  ```html
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
  />
  ```

- iPhone 点进字号小于 16 的输入框会把整页放大，退出来也不缩回去。把展示应用 `src/global.css` 最后那段 `@supports (-webkit-touch-callout: none)` 复制到全局 CSS，写在 `@layer` 外面。

### 网站

下面的步骤在空的 Next.js 16.5 项目里走过一遍（App Router、Turbopack），全部组件和 48 屏都放了进去，能通过类型检查和正式构建，画面和展示应用一致；npm 和 pnpm 都试过，新项目默认打开的 `cacheComponents` 开着、关掉也都试过。

1. 项目里要有 React 19 和 Tailwind CSS 4，路径别名 `@/` 指向 `src/`。用 `create-next-app` 新建的，选 TypeScript、Tailwind CSS 和 `src/` 目录就都有了。
2. 在根目录建 `components.json`，已经有的只加 `registries`：

   ```json
   {
     "style": "new-york",
     "rsc": true,
     "tsx": true,
     "tailwind": { "config": "", "css": "src/app/globals.css", "baseColor": "neutral" },
     "aliases": { "components": "@/components", "utils": "@/lib/utils" },
     "registries": {
       "@ui-web": {
         "url": "https://raw.githubusercontent.com/design-hatch/ui/main/r/web/{name}.json"
       }
     }
   }
   ```

3. 安装，依赖的部件和包会自动带上。组件装到 `src/components/ui/`，主题装到 `src/ui-theme.css`：

   ```bash
   npx shadcn@4.24.1 add @ui-web/theme @ui-web/button
   ```

4. 主题里的字体要由项目加载，不加载就用系统字体。中文按用到的字分块下载，不会一次下完：

   ```bash
   npm install @fontsource/noto-sans-sc @fontsource/manrope @fontsource/jetbrains-mono
   ```

   把 `src/app/globals.css` 换成下面这样。新项目自带的 `:root`、`@theme` 和 `body` 那几段要删掉，不然会盖住主题的底色和字体：

   ```css
   @import "tailwindcss";
   @import "../ui-theme.css";
   @import "@fontsource/noto-sans-sc/400.css";
   @import "@fontsource/noto-sans-sc/500.css";
   @import "@fontsource/noto-sans-sc/600.css";
   @import "@fontsource/noto-sans-sc/700.css";
   @import "@fontsource/manrope/400.css";
   @import "@fontsource/manrope/500.css";
   @import "@fontsource/manrope/600.css";
   @import "@fontsource/manrope/700.css";
   @import "@fontsource/jetbrains-mono/400.css";
   ```

   再把展示应用 `src/global.css` 里的 `@layer base` 整段复制到后面。底色、标题不被顶部导航挡住、手机底部的操作栏不挡住正在写的字，都靠它。

5. 建 `src/app/providers.tsx`，站内的链接才不会整页刷新。它的第一行必须是 `"use client"`，不能直接写在 `layout.tsx` 里：

   ```tsx
   "use client";

   import Link from "next/link";
   import type { ReactNode } from "react";
   import { LinkProvider } from "@/components/ui/nav-link";
   import { Toaster } from "@/components/ui/toast";
   import { TooltipProvider } from "@/components/ui/tooltip";

   export function Providers({ children }: { children: ReactNode }) {
     return (
       <LinkProvider component={Link}>
         <TooltipProvider>
           {children}
           <Toaster />
         </TooltipProvider>
       </LinkProvider>
     );
   }
   ```

   用到的三个组件要装上：`nav-link`、`toast`、`tooltip`。

6. `src/app/layout.tsx` 写成下面这样。深色看 `<html>` 上有没有 `dark` 类，这段脚本让它跟随系统，在画出页面之前就运行，不会先闪一下浅色；`viewport` 让页面让开刘海和底部横条，Android 弹出键盘时底部的按钮也不会被挡住：

   ```tsx
   import type { Metadata, Viewport } from "next";
   import type { ReactNode } from "react";
   import "./globals.css";
   import { Providers } from "./providers";

   export const metadata: Metadata = { title: "网站名" };
   export const viewport: Viewport = {
     viewportFit: "cover",
     interactiveWidget: "resizes-content",
   };

   const THEME = `(() => {
     const system = matchMedia("(prefers-color-scheme: dark)");
     const apply = () => {
       document.documentElement.classList.toggle("dark", system.matches);
       document.documentElement.style.colorScheme = system.matches ? "dark" : "light";
     };
     apply();
     system.addEventListener("change", apply);
   })()`;

   export default function RootLayout({ children }: { children: ReactNode }) {
     return (
       <html lang="zh-CN" suppressHydrationWarning>
         <head>
           <script dangerouslySetInnerHTML={{ __html: THEME }} />
         </head>
         <body>
           <Providers>{children}</Providers>
         </body>
       </html>
     );
   }
   ```

7. 新项目自带的 ESLint 规则会在 `nav-link.tsx` 和 `use-selected-spot.ts` 里各报一处错，都不影响使用。在 `eslint.config.mjs` 的 `globalIgnores` 里加上 `"src/components/ui/**"`。
8. 换肤和移动端相同，覆盖 `--ui-palette-brand-50` 到 `--ui-palette-brand-950`，写在主题之后。

#### 复制整页

49 屏页面不在安装清单里。想直接用某一屏，就从 `apps/showcase-web/src/layouts/` 复制那个文件和它引用的同目录文件，再把用到的组件装上。`screens/` 里是给展示应用接示例数据和路由的，不用复制，照着它把页面接到自己的接口。另外要留意：

- `site-page.tsx`、`simple-page.tsx` 和 `home.tsx` 引用了 `src/samples/` 里的品牌、菜单、页脚和首页内容，换成自己的。
- 几个 `*-check.ts` 引用同目录文件时带着 `.ts`，在 `tsconfig.json` 的 `compilerOptions` 里加 `"allowImportingTsExtensions": true`。
- 图片用 `next/image`：页面收的是写好的图片，传 `<Image src={…} alt="" />` 就行，一打开就看得到的加 `loading="eager"`。只有文章卡片自己写了 `<img>`，在 `blocks/article-card.tsx` 里换。
- 提交用写了 `"use server"` 的函数，可以直接从服务端的页面传进去。没做成时返回原因，登录这类成功以后要换页的，在里面调用 `redirect()`：

  ```tsx
  // src/app/login/actions.ts
  "use server";

  import { redirect } from "next/navigation";
  import type { SignInData } from "@/layouts/account-check";

  export async function signIn({ email, password }: SignInData) {
    const ok = await checkPassword(email, password); // 换成自己的接口
    if (!ok) return { password: "密码不对，请再试一次" };
    redirect("/");
  }
  ```

  ```tsx
  // src/app/login/page.tsx
  import { SignIn } from "@/layouts/sign-in";
  import { signIn } from "./actions";

  export default function Page() {
    return <SignIn onSignIn={signIn} forgotHref="/forgot-password" signUpHref="/sign-up" />;
  }
  ```

- `status-page.tsx` 的 `NotFound` 放进 `not-found.tsx`；`ServerError` 放进 `error.tsx`，把 Next.js 给的 `retry` 直接传给 `onRetry`，`error.digest` 传给 `code`。
- 打开了 `cacheComponents` 的项目，离开的页面只是藏起来，状态还在。表单提交成功以后会自己清空，视频会自己停下；自己写的、回来时应该重新开始的状态，照 `use-submit.ts` 的 `useReturn` 处理。

### 更新

下面以移动端为例，管理后台把 `@ui-mobile` 换成 `@ui-admin`，网站换成 `@ui-web`。

装好的源码归项目所有，可以随便改。更新要加 `--overwrite` 重新安装，它会连依赖的部件一起覆盖：只更新 `dialog`，改过的 `text.tsx`、`button.tsx` 也会还原成原版，没提交过的改动找不回来。所以留一个只放原版的分支，新旧两边由 git 合并。

装好、还没改任何东西时，先提交一次，再留下这个分支。已经改过的项目，从当初安装的那次提交拉出来：

```bash
git branch ui-vendor
```

以后更新，或者再装别的组件，都先提交手上的改动，再在这个分支上装：

```bash
git switch ui-vendor
npx shadcn@4.24.1 add @ui-mobile/dialog --overwrite
git add -A && git commit -m "更新组件库"
git switch main && git merge ui-vendor
```

两边改了同一处，git 会报冲突，不会悄悄丢掉。

要把装过的全部更新一遍，还是在 `ui-vendor` 分支上，把上面的 `add` 换成下面这条。它按 `src/components/ui/` 里的文件名列出装过的，所以这个分支的这个目录里只能有组件库的文件：

```bash
npx shadcn@4.24.1 add @ui-mobile/theme $(ls src/components/ui | sed -E 's|^(.*)\.tsx?$|@ui-mobile/\1|') --overwrite
```

### 试装没推送的改动

在本仓库运行 `pnpm serve:registry`，把项目里的清单地址临时换成 `http://localhost:4873/r/mobile/{name}.json`，管理后台是 `r/admin/`，网站是 `r/web/`。

## 许可

代码用 [MIT 许可证](LICENSE)，可以自由使用、修改和用在商业项目里。图标取自 Lucide 等项目，它们的许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

微信、微信支付、支付宝的名称和标志是各自公司的商标，不在 MIT 许可范围内，这里收录它们不表示与这些公司有合作。用在自己的项目里之前，先确认符合对方的品牌规范。
