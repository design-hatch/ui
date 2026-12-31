# 移动端：组件清单

有两套组件库：`packages/mobile-soft/` 是完整的一套，`packages/mobile-dense/` 是第二套，只有几个组件。行为都来自 `@ui/base-native`，规格见[行为](behavior.md)。

## 第一套 soft

| 分类 | 组件                                | 文件                         |
| ---- | ----------------------------------- | ---------------------------- |
| 基础 | 按钮 Button                         | `button.tsx`                 |
| 基础 | 图标按钮 IconButton                 | `icon-button.tsx`            |
| 基础 | 悬浮按钮 Fab                        | `fab.tsx`                    |
| 基础 | 第三方登录按钮 SocialLoginButton    | `social-login-button.tsx`    |
| 基础 | 第三方标志 SocialLogo               | `social-logo.tsx`            |
| 基础 | 支付方式标志 PaymentLogo            | `payment-logo.tsx`           |
| 基础 | 品牌标志 BrandLogo                  | `brand-logo.tsx`             |
| 基础 | 链接 Link                           | `link.tsx`                   |
| 基础 | 分割线 Divider                      | `divider.tsx`                |
| 表单 | 文本框 TextField                    | `text-field.tsx`             |
| 表单 | 多行文本 TextArea                   | `text-area.tsx`              |
| 表单 | 搜索框 SearchField                  | `search-field.tsx`           |
| 表单 | 密码框 PasswordField                | `password-field.tsx`         |
| 表单 | 验证码 OtpField                     | `otp-field.tsx`              |
| 表单 | 数字步进器 Stepper                  | `stepper.tsx`                |
| 表单 | 复选 Checkbox                       | `checkbox.tsx`               |
| 表单 | 单选 Radio                          | `radio.tsx`                  |
| 表单 | 开关 Switch                         | `switch.tsx`                 |
| 表单 | 滑块 Slider                         | `slider.tsx`                 |
| 表单 | 分段控件 SegmentedControl           | `segmented-control.tsx`      |
| 表单 | 评分 Rating、评分展示 RatingSummary | `rating.tsx`                 |
| 表单 | 选择框 SelectField                  | `select-field.tsx`           |
| 表单 | 选择器 Picker                       | `picker.tsx`                 |
| 表单 | 日历 Calendar                       | `calendar.tsx`               |
| 表单 | 快选日期 QuickDate                  | `quick-date.tsx`             |
| 表单 | 图片上传 ImageUpload                | `image-upload.tsx`           |
| 表单 | 文件上传 FileUpload                 | `file-upload.tsx`            |
| 表单 | 头像上传 AvatarUpload               | `avatar-upload.tsx`          |
| 表单 | 裁剪框 CropFrame                    | `crop-frame.tsx`             |
| 导航 | 顶部栏 TopBar                       | `top-bar.tsx`                |
| 导航 | 底部标签栏 TabBar                   | `tab-bar.tsx`                |
| 导航 | 底部操作栏 BottomBar                | `bottom-bar.tsx`             |
| 导航 | 标签页 Tabs                         | `tabs.tsx`                   |
| 导航 | 分页指示器 PageIndicator            | `page-indicator.tsx`         |
| 导航 | 步骤条 Steps                        | `steps.tsx`                  |
| 导航 | 侧边抽屉 Drawer                     | `drawer.tsx`                 |
| 导航 | 宫格入口 EntryGrid                  | `entry-grid.tsx`             |
| 列表 | 列表项 ListItem、列表分组 ListGroup | `list.tsx`                   |
| 列表 | 图文列表项 PhotoItem、PhotoRow      | `photo-item.tsx`             |
| 列表 | 图文卡片 PhotoCard、PhotoCardFrame  | `photo-card.tsx`             |
| 列表 | 通栏列表 FlatList                   | `flat-list.tsx`              |
| 列表 | 区块标题 SectionHeader              | `section-header.tsx`         |
| 列表 | 下拉刷新 PullRefresh                | `pull-refresh.tsx`           |
| 列表 | 上拉加载 LoadMore                   | `load-more.tsx`              |
| 列表 | 左滑操作 SwipeAction                | `swipe-action.tsx`           |
| 列表 | 长按菜单 ContextMenu                | `context-menu.tsx`           |
| 列表 | 索引条 IndexBar                     | `index-bar.tsx`              |
| 列表 | 下拉筛选 FilterDropdown             | `filter-dropdown.tsx`        |
| 展示 | 头像 Avatar、头像组 AvatarGroup     | `avatar.tsx`                 |
| 展示 | 标签 Tag                            | `tag.tsx`                    |
| 展示 | 筛选标签 Chip                       | `chip.tsx`                   |
| 展示 | 徽标 Badge                          | `badge.tsx`                  |
| 展示 | 图片 Image                          | `image.tsx`                  |
| 展示 | 统计数值 Stat、统计组 StatGroup     | `stat.tsx`                   |
| 展示 | 描述列表 DescriptionList            | `description-list.tsx`       |
| 展示 | 卡片 Card                           | `card.tsx`                   |
| 展示 | 轮播 Carousel                       | `carousel.tsx`               |
| 展示 | 折叠面板 Accordion                  | `accordion.tsx`              |
| 展示 | 时间线 Timeline                     | `timeline.tsx`               |
| 反馈 | 轻提示 Toast                        | `toast.tsx`                  |
| 反馈 | 横幅 Banner                         | `banner.tsx`                 |
| 反馈 | 对话框 Dialog                       | `dialog.tsx`                 |
| 反馈 | 气泡提示 Tooltip                    | `tooltip.tsx`                |
| 反馈 | 进度条 ProgressBar                  | `progress-bar.tsx`           |
| 反馈 | 环形进度 ProgressRing               | `progress-ring.tsx`          |
| 反馈 | 状态图标 StatusIcon                 | `status-icon.tsx`            |
| 反馈 | 底部弹层 BottomSheet                | `bottom-sheet.tsx`           |
| 反馈 | 操作菜单 ActionSheet                | `action-sheet.tsx`           |
| 反馈 | 加载图标 Spinner、加载 Loading      | `spinner.tsx`、`loading.tsx` |
| 反馈 | 骨架屏 Skeleton                     | `skeleton.tsx`               |
| 反馈 | 整页状态 PageState                  | `page-state.tsx`             |
| 场景 | 权限说明 PermissionSheet            | `permission-sheet.tsx`       |
| 场景 | 权限提示条 PermissionNotice         | `permission-notice.tsx`      |
| 场景 | 权限项 PermissionItem               | `permission-item.tsx`        |
| 场景 | 消息气泡 MessageBubble              | `message-bubble.tsx`         |
| 场景 | 消息输入栏 MessageInput             | `message-input.tsx`          |
| 场景 | 会话提示 ChatNotice                 | `chat-notice.tsx`            |
| 场景 | 扫码框 ScanFrame                    | `scan-frame.tsx`             |
| 场景 | 扫码工具 ScanTool                   | `scan-tool.tsx`              |
| 场景 | 地图 MapView                        | `map-view.tsx`               |
| 场景 | 地图标记 MapMarker                  | `map-marker.tsx`             |
| 场景 | 定位按钮 LocateButton               | `locate-button.tsx`          |
| 场景 | 地点卡片 PlaceCard                  | `place-card.tsx`             |
| 场景 | 评论项 CommentItem                  | `comment-item.tsx`           |

组件在 `packages/mobile-soft/src/`，引用时用包名加文件名，不带分类，例如 `@ui/mobile-soft/button`。表里没有的文件在 `common/` 和 `parts/`：`common/` 里的同样能按包名引用，例如页面外壳 `page`、整页状态的位置 `state-area`、`use-leave-guard` 和 `status-bar`，见[装进项目](install.md#页面外壳)；`parts/` 只给组件内部用。

已在 iOS 和 Android 模拟器上检查过，也用真机（iPhone 12 Pro Max、Galaxy S24）检查过。宽屏和窄屏只在模拟器上检查过：iPhone Duo 的外屏和内屏，Android 的 320、700 和 950 宽。

选图、选文件、裁图、相机和扫码识别、地图、定位、系统权限都由项目负责，组件只管界面，不带这些原生依赖。

Android 上“下拉到可以松手、左滑过一半”的震动，设计稿写的是 `GESTURE_THRESHOLD_ACTIVATE`，`expo-haptics` 没有这一种，用了相近的 `GESTURE_START`。

第三方标志、支付方式标志和品牌标志收哪些、怎么换，见[标志和商标](../logos.md)。

## 第二套 dense

| 分类 | 组件                                                | 文件               |
| ---- | --------------------------------------------------- | ------------------ |
| 基础 | 按钮 Button                                         | `button.tsx`       |
| 基础 | 分割线 Divider                                      | `divider.tsx`      |
| 表单 | 文本框 TextField                                    | `text-field.tsx`   |
| 列表 | 列表行 ListRow、列表项 ListItem、列表分组 ListGroup | `list.tsx`         |
| 列表 | 左滑操作 SwipeAction                                | `swipe-action.tsx` |
| 反馈 | 对话框 Dialog                                       | `dialog.tsx`       |
| 反馈 | 底部弹层 BottomSheet                                | `bottom-sheet.tsx` |
| 反馈 | 操作菜单 ActionSheet                                | `action-sheet.tsx` |
| 反馈 | 加载图标 Spinner                                    | `spinner.tsx`      |

引用时用 `@ui/mobile-dense/button` 这样的名字。参数名和第一套相同，设计不一样的地方才不同：

- `Button` 默认 `size="md"`，高 40，按文字定宽；`lg` 高 48，用于一屏底部单独一个的主操作。没有 `elevated`、`xl` 和 `tight`。
- `TextField` 没有 `sunken`；标签固定在框的上方，`hideLabel` 只留给读屏念。
- `ListGroup` 左右铺满，分割线不缩进，所以没有 `divider`、`sunken`；`plain` 用在弹层里，去掉底色和上下两条线。
- `SwipeAction` 的参数和第一套完全相同。`SwipeButton` 的 `danger` 是浅红，多一个实心红的 `danger-solid`，只给“确认删除”用。
- `Dialog` 的两个按钮按文字定宽、靠右排，一行放不下时自己改成上下排，`stacked` 只在想直接上下排时传。
- `ActionSheet` 和第一套一样只放操作，没有选中；要从几项里选一个时，用 `BottomSheet` 放 `ListItem`。
- `Spinner` 只有 16 和 20，没有轨道，所以没有 `onSolid`；`Divider` 没有参数。

`className` 只管最外层的排布，局部的样子用 `classNames` 按部位改，例如 `classNames={{ shape: "rounded-full" }}`，写在后面的类名会盖掉组件自己的。对话框和弹层没有 `className`。图标不跟着 `label`、`title` 的颜色变；写了 `background` 的颜色，禁用、按下和出错时也是它。

高度读 `--height-dense-*` 变量，项目在主题里改了，点按区域跟着算。用 `classNames.box` 只改一处的高度时，点按区域仍按变量算：改高了没有影响，改得比原来矮，可点的范围可能不到 48。
