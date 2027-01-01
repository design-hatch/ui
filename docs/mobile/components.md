# 移动端：组件清单

有两套组件库：`packages/mobile-soft/` 是完整的一套，`packages/mobile-dense/` 是第二套，只有几个组件。行为都来自 `@ui/base-native`，规格见[行为](behavior.md)。

## 第一套 soft

| 分类 | 组件                                  | 文件                         |
| ---- | ------------------------------------- | ---------------------------- |
| 基础 | 按钮 Button                           | `button.tsx`                 |
| 基础 | 图标按钮 IconButton                   | `icon-button.tsx`            |
| 基础 | 文字操作 TextButton                   | `text-button.tsx`            |
| 基础 | 悬浮按钮 Fab                          | `fab.tsx`                    |
| 基础 | 链接 Link                             | `link.tsx`                   |
| 基础 | 分割线 Divider                        | `divider.tsx`                |
| 表单 | 文本框 TextField                      | `text-field.tsx`             |
| 表单 | 多行文本 TextArea                     | `text-area.tsx`              |
| 表单 | 搜索框 SearchField                    | `search-field.tsx`           |
| 表单 | 密码框 PasswordField                  | `password-field.tsx`         |
| 表单 | 验证码 OtpField                       | `otp-field.tsx`              |
| 表单 | 数字步进器 Stepper                    | `stepper.tsx`                |
| 表单 | 复选 Checkbox                         | `checkbox.tsx`               |
| 表单 | 单选 Radio                            | `radio.tsx`                  |
| 表单 | 开关 Switch                           | `switch.tsx`                 |
| 表单 | 滑块 Slider                           | `slider.tsx`                 |
| 表单 | 分段控件 SegmentedControl             | `segmented-control.tsx`      |
| 表单 | 评分 Rating                           | `rating.tsx`                 |
| 表单 | 选择框 SelectField                    | `select-field.tsx`           |
| 表单 | 选择器 Picker                         | `picker.tsx`                 |
| 表单 | 日历 Calendar                         | `calendar.tsx`               |
| 表单 | 裁剪框 CropFrame                      | `crop-frame.tsx`             |
| 导航 | 顶部栏 TopBar、TopBarBack             | `top-bar.tsx`                |
| 导航 | 底部标签栏 TabBar                     | `tab-bar.tsx`                |
| 导航 | 底部操作栏 BottomBar、BottomBarItem   | `bottom-bar.tsx`             |
| 导航 | 标签页 Tabs                           | `tabs.tsx`                   |
| 导航 | 分页指示器 PageIndicator              | `page-indicator.tsx`         |
| 导航 | 步骤条 Steps                          | `steps.tsx`                  |
| 导航 | 侧边抽屉 Drawer                       | `drawer.tsx`                 |
| 列表 | 列表行 ListRow、ListItem、ListGroup   | `list.tsx`                   |
| 列表 | 选项行 OptionRow                      | `option-row.tsx`             |
| 列表 | 通栏列表 FlatList                     | `flat-list.tsx`              |
| 列表 | 区块标题 SectionHeader                | `section-header.tsx`         |
| 列表 | 下拉刷新 PullRefresh                  | `pull-refresh.tsx`           |
| 列表 | 上拉加载 LoadMore                     | `load-more.tsx`              |
| 列表 | 左滑操作 SwipeAction                  | `swipe-action.tsx`           |
| 列表 | 长按菜单 ContextMenu                  | `context-menu.tsx`           |
| 列表 | 索引条 IndexBar                       | `index-bar.tsx`              |
| 列表 | 下拉筛选 FilterDropdown               | `filter-dropdown.tsx`        |
| 展示 | 头像 Avatar、头像组 AvatarGroup       | `avatar.tsx`                 |
| 展示 | 标签 Tag                              | `tag.tsx`                    |
| 展示 | 筛选标签 Chip                         | `chip.tsx`                   |
| 展示 | 徽标 Badge                            | `badge.tsx`                  |
| 展示 | 图片 Image                            | `image.tsx`                  |
| 展示 | 统计数值 Stat、统计组 StatGroup       | `stat.tsx`                   |
| 展示 | 描述列表 DescriptionList              | `description-list.tsx`       |
| 展示 | 卡片 Card                             | `card.tsx`                   |
| 展示 | 轮播 Carousel                         | `carousel.tsx`               |
| 展示 | 折叠面板 Accordion                    | `accordion.tsx`              |
| 展示 | 时间线 Timeline                       | `timeline.tsx`               |
| 反馈 | 轻提示 Toast                          | `toast.tsx`                  |
| 反馈 | 横幅 Banner                           | `banner.tsx`                 |
| 反馈 | 对话框 Dialog                         | `dialog.tsx`                 |
| 反馈 | 气泡提示 Tooltip                      | `tooltip.tsx`                |
| 反馈 | 进度条 ProgressBar                    | `progress-bar.tsx`           |
| 反馈 | 环形进度 ProgressRing                 | `progress-ring.tsx`          |
| 反馈 | 状态图标 StatusIcon                   | `status-icon.tsx`            |
| 反馈 | 底部弹层 BottomSheet                  | `bottom-sheet.tsx`           |
| 反馈 | 操作菜单 ActionSheet、ActionSheetItem | `action-sheet.tsx`           |
| 反馈 | 加载图标 Spinner、加载 Loading        | `spinner.tsx`、`loading.tsx` |
| 反馈 | 骨架屏 SkeletonGroup、SkeletonBlock   | `skeleton.tsx`               |
| 反馈 | 整页状态 PageState                    | `page-state.tsx`             |

组件在 `packages/mobile-soft/src/`，引用时用包名加文件名，不带分类，例如 `@ui/mobile-soft/button`。表里没有的文件在 `common/` 和 `parts/`：`common/` 里的同样能按包名引用，例如页面外壳 `page`、整页状态的位置 `state-area`、三种环境 `environment`、悬浮的胶囊条 `floating-bar`、`use-leave-guard` 和 `status-bar`，见[装进项目](install.md#页面外壳)；应用自己拼成品时用的零件也在这里，见下面的[不在组件库里的成品](#不在组件库里的成品)；`parts/` 只给组件内部用。

已在 iOS 和 Android 模拟器上检查过。拆出基础库以后，用正式版在 iPhone 12 Pro Max 上看过；Android 真机（Galaxy S24）只检查过改成包以前的版本。参数改成插槽式以后只在两个模拟器上检查过：展示应用的全部画面，和照[装进项目](install.md)从空的 Expo 项目装起来的正式版，真机还没有重看。宽屏和窄屏只在模拟器上检查过：iPhone Duo 的外屏和内屏，Android 的 320、700 和 950 宽。

选图、选文件、裁图这些由项目负责，组件只管界面，不带原生依赖。

Android 上“下拉到可以松手、左滑过一半”的震动，设计稿写的是 `GESTURE_THRESHOLD_ACTIVATE`，`expo-haptics` 没有这一种，用了相近的 `GESTURE_START`。

包里不带第三方标志、支付方式标志和品牌标志，应用自己放，收哪些、怎么放见[标志和商标](../logos.md)。

### 参数都照新标准改过了

组件都照[什么能进组件库](../structure.md#什么能进组件库)和[组件的参数](conventions.md#组件的参数)改过：位置是插槽，文字的位置收节点，不收配置对象，`variant` 只说长相。展示应用里原来靠参数拼出来的样子，改成应用自己拼，放在 `src/components/`，见[展示应用](showcase.md#谁能引用谁)。名字说的是内容的 23 个已经移出去，见下一节。

改的时候为了让插槽里有东西可放，加了两个通用的组件，`Badge` 也多了颜色：

- `文字操作 TextButton`：只有字、没有底色和留白的操作。放进别的组件的插槽里：输入框的 `trailing`、横幅的 `actions`、区块标题的 `trailing`。颜色、字号、粗细跟着旁边的文字选。
- `选项行 OptionRow`：圆角、能选中的一行，前后放什么由应用定。抽屉里的入口、下拉面板里的单选都用它，原来的抽屉项、下拉选项不再单独有。
- `Badge` 的 `tone`：`error`（默认）、`success`、`brand`。图标按钮、头像、底部标签栏的 `badge` 插槽里放它，放数字还是圆点、什么颜色，由应用定。

去掉的是按内容分的变体，画面都能照原样拼回来：

| 组件                                                  | 去掉的                                                          | 现在怎么拼                                                                                     |
| ----------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `PageState`                                           | 八种 `type`（空、断网、出错、超时、没权限、成功、失败、处理中） | `icon` 加 `tone`（`brand`、`neutral`、`success`、`error`），按钮放 `actions`                   |
| `Skeleton`                                            | 五种形状（文字、列表、卡片、宫格、详情）                        | 用 `SkeletonGroup` 包几个 `SkeletonBlock` 自己排，照着拼的在展示应用的 `skeletons.tsx`         |
| `Stat`                                                | 上升、下降、持平和它们的颜色                                    | `footer` 放应用自己的一行，见 `stat-change.tsx`                                                |
| `TimelineItem`                                        | 标题、说明、时间三行，最新、过去、异常三种状态                  | `children` 放内容，圆点用 `variant`（空心、实心）或 `leading` 换掉，见 `timeline-entry.tsx`    |
| `DescriptionItem`                                     | 合计行、警告色、尾部的操作                                      | 字样用 `classNames` 改；整行能点传 `onPress`，图标传 `icon`                                    |
| `Carousel`                                            | 只能放图的 `items`                                              | `children`，每个孩子一页，放什么都行；放图见 `picture-slide.tsx`                               |
| `Rating`                                              | `RatingSummary`（一颗星加平均分）                               | 用 `icons` 里的 `StarIcon` 自己拼，见 `rating-summary.tsx`                                     |
| `Drawer`                                              | 抽屉项的列表                                                    | `children` 放 `OptionRow`，见 `drawer-entry.tsx`。抽屉不再替条目收起，要收起的自己调 `onClose` |
| `FilterDropdown`                                      | 下拉选项、分组、底部的两个按钮                                  | `children` 放 `OptionRow` 或几组 `Chip`（分组见 `chip-group.tsx`），按钮放 `footer`            |
| `ActionSheet`                                         | `items` 数组、内置的“取消”                                      | `children` 放 `ActionSheetItem`，“取消”放 `footer`                                             |
| `BottomSheet`、`Banner`、`SectionHeader`、`TextField` | 文字操作和按钮的配置对象                                        | `actions`、`trailing` 插槽里放 `Button`、`TextButton`、`IconButton`                            |
| `IconButton`、`Avatar`、`TabBar`                      | 红点、在线、未读                                                | `badge` 插槽                                                                                   |

旧参数和新参数的对照见[装进项目](install.md#从装源码的旧版本换过来)。

容器给出[三种环境](conventions.md#放在一起)，里面的输入框、搜索框、选择框、筛选标签、列表分组、描述列表、图标按钮、文字和文字操作自己适应，应用不用再一处处传 `sunken`、`plain`；禁用的行、卡片、表单项、输入框里，带 `disabled` 参数的控件也都跟着禁用。这类参数留着，只在要强行指定时传。

### 不在组件库里的成品

名字说的是内容的组件不进组件库，由应用用控件和容器拼。上一节表里“现在怎么拼”提到的几个文件（`skeletons`、`stat-change`、`timeline-entry`、`picture-slide`、`rating-summary`、`drawer-entry`、`chip-group`）也在同一个目录，它们是从组件的参数里搬出来的，示例在对应组件的示例里。顶部栏、底部栏、列表项和卡片改成插槽以后，原来的几种排法也在这里：`action-bars`（底部操作栏的五种排法）、`bar-heading`（栏里带头像的两行标题）、`media-item`（前面带头像或图片的列表项）、`picture-card`（图文卡片），示例同样在这四个组件的示例里。原来在包里的 23 个都移到了展示应用的 `apps/showcase-mobile-soft/src/components/`，只引用包里对外的东西，项目要用就把文件复制到自己的 `components/` 里改：

| 用处         | 文件                                                                                          | 用什么拼的                                                                  |
| ------------ | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 标志和登录   | `social-login-button`、`social-logo`、`payment-logo`（图在 `payment-logo-images.ts`）         | 自己画的按钮和标志。标志的规则见[标志和商标](../logos.md)                   |
| 上传和选日期 | `image-upload`、`file-upload`（一行文件是 `upload-file-item`）、`avatar-upload`、`quick-date` | 两个上传的标签、说明和报错用 `Field`，头像上传用 `Avatar`                   |
| 入口和条目   | `entry-grid`、`photo-item`、`photo-card`（方图是 `photo`）                                    | 图文列表项用 `ListRow`，图文卡片用 `Card`，角标用 `Badge`                   |
| 权限         | `permission-sheet`、`permission-notice`、`permission-item`                                    | 弹层用 `Sheet`，提示条用基础库的 `Overlay` 加 `PopIn`，权限项用 `ListRow`   |
| 对话和评论   | `message-bubble`、`message-input`、`chat-notice`、`comment-item`                              | 输入栏的框用 `FieldSurface`、`FieldOutline`，气泡的长按菜单用 `ContextMenu` |
| 扫码         | `scan-frame`、`scan-tool`                                                                     | 四周压暗用 `Cutout`                                                         |
| 地图         | `map-view`、`map-marker`、`locate-button`、`place-card`                                       | 自己画的容器和标记。地图本身、定位和权限由项目接                            |

为了拼它们，包里多开放了几样零件，都按包名引用：

- `field`：`Field` 是标签在上、内容在中间、说明和报错在下的外框，里面放的不是输入框时用，例如上传；`FieldNote` 是下面那一行；`FieldSurface`、`FieldOutline` 是输入框的底和聚焦、出错时的那圈，自己拼输入区时用。
- `cutout`：`Cutout` 是盖在画面上、中间挖出一个框的压暗层，裁剪框也用它。
- `pop-in`：`PopIn` 是淡入同时从 95% 放大的出现方式，对话框、气泡提示都这样出现。

`Card` 也跟着补了一处：当列表里的一条用、外面包着左滑操作时，横着划过不算点击。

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

引用时用 `@ui/mobile-dense/button` 这样的名字。参数还是第一套改成插槽式以前的写法：对话框的 `primary`、`secondary`，弹层的 `primary`、`secondary`、`action`，操作菜单的 `items`，文本框的 `action` 都是配置对象，容器也不把底色、按下、禁用告诉里面。两套各是各的，不要求一样；这一套改到时照[组件的参数](conventions.md#组件的参数)写。和第一套不一样的地方：

- `Button` 默认 `size="md"`，高 40，按文字定宽；`lg` 高 48，用于一屏底部单独一个的主操作。没有 `elevated`、`xl` 和 `tight`。
- `TextField` 没有 `sunken`；标签固定在框的上方，`hideLabel` 不显示它。
- `ListGroup` 左右铺满，分割线不缩进，所以没有 `divider`、`sunken`；`plain` 用在弹层里，去掉底色和上下两条线。
- `SwipeAction` 的参数和第一套完全相同。`SwipeButton` 的 `danger` 是浅红，多一个实心红的 `danger-solid`，只给“确认删除”用。
- `Dialog` 的两个按钮按文字定宽、靠右排，一行放不下时自己改成上下排，`stacked` 只在想直接上下排时传。
- `ActionSheet` 和第一套一样只放操作，没有选中；要从几项里选一个时，用 `BottomSheet` 放 `ListItem`。
- `Spinner` 只有 16 和 20，没有轨道，所以没有 `onSolid`；`Divider` 没有参数。

`className` 只管最外层的排布，局部的样子用 `classNames` 按部位改，例如 `classNames={{ shape: "rounded-full" }}`，写在后面的类名会盖掉组件自己的。对话框和弹层没有 `className`。图标不跟着 `label`、`title` 的颜色变；写了 `background` 的颜色，禁用、按下和出错时也是它。

高度读 `--height-dense-*` 变量，项目在主题里改了，点按区域跟着算。用 `classNames.box` 只改一处的高度时，点按区域仍按变量算：改高了没有影响，改得比原来矮，可点的范围可能不到 48。
