# 网站：组件清单

一共 61 个，和设计稿里的同名：

| 分类 | 组件                                       | 文件                    |
| ---- | ------------------------------------------ | ----------------------- |
| 基础 | 按钮 Button                                | `button.tsx`            |
| 基础 | 图标按钮 IconButton                        | `icon-button.tsx`       |
| 基础 | 链接 Link                                  | `link.tsx`              |
| 基础 | 功能图标 FeatureIcon                       | `feature-icon.tsx`      |
| 基础 | 分割线 Divider                             | `divider.tsx`           |
| 表单 | 复选 Checkbox                              | `checkbox.tsx`          |
| 表单 | 文本框 TextField                           | `text-field.tsx`        |
| 表单 | 多行文本 TextArea                          | `text-area.tsx`         |
| 表单 | 密码框 PasswordField                       | `password-field.tsx`    |
| 表单 | 搜索框 SearchField                         | `search-field.tsx`      |
| 表单 | 验证码 OtpField                            | `otp-field.tsx`         |
| 表单 | 下拉选择 SelectField、选择面板 SelectPanel | `select-field.tsx`      |
| 表单 | 开关 Switch                                | `switch.tsx`            |
| 表单 | 分段控件 SegmentedControl                  | `segmented-control.tsx` |
| 表单 | 单选 Radio                                 | `radio.tsx`             |
| 表单 | 选项卡片 ChoiceCards、ChoiceCard           | `choice-card.tsx`       |
| 表单 | 拖放区 DropZone                            | `drop-zone.tsx`         |
| 导航 | 顶部导航 SiteHeader、跳到正文 SkipLink     | `site-header.tsx`       |
| 导航 | 下拉大菜单 MegaMenu                        | `mega-menu.tsx`         |
| 导航 | 抽屉 Drawer                                | `drawer.tsx`            |
| 导航 | 面包屑 Breadcrumb                          | `breadcrumb.tsx`        |
| 导航 | 标签页 Tabs                                | `tabs.tsx`              |
| 导航 | 侧边目录 SideNav                           | `side-nav.tsx`          |
| 导航 | 页内目录 Toc                               | `toc.tsx`               |
| 导航 | 分页 Pagination                            | `pagination.tsx`        |
| 导航 | 回到顶部 BackToTop                         | `back-to-top.tsx`       |
| 展示 | 卡片 Card                                  | `card.tsx`              |
| 展示 | 列表行 ListRow                             | `list-row.tsx`          |
| 展示 | 区块标题 SectionHeader                     | `section-header.tsx`    |
| 展示 | 头像 Avatar                                | `avatar.tsx`            |
| 展示 | 头像组 AvatarGroup                         | `avatar-group.tsx`      |
| 展示 | 徽标 Badge                                 | `badge.tsx`             |
| 展示 | 标签 Tag                                   | `tag.tsx`               |
| 展示 | 折叠面板 Accordion                         | `accordion.tsx`         |
| 展示 | 设备框 DeviceFrame                         | `device-frame.tsx`      |
| 展示 | 引用 Quote                                 | `quote.tsx`             |
| 展示 | 代码块 CodeBlock                           | `code-block.tsx`        |
| 展示 | 提示块 Callout                             | `callout.tsx`           |
| 展示 | 筛选标签 Chip、ChipGroup                   | `chip.tsx`              |
| 展示 | 表格 Table                                 | `table.tsx`             |
| 展示 | 对比表 CompareTable                        | `compare-table.tsx`     |
| 展示 | 时间线 Timeline                            | `timeline.tsx`          |
| 展示 | 要点 CheckItem                             | `check-item.tsx`        |
| 展示 | 步骤卡片 StepCards、StepCard               | `step-cards.tsx`        |
| 展示 | 统计数值 Stat、统计组 StatGroup            | `stat.tsx`              |
| 展示 | 倒计时 Countdown                           | `countdown.tsx`         |
| 展示 | 图片 Image                                 | `image.tsx`             |
| 展示 | 视频 Video                                 | `video.tsx`             |
| 展示 | 轮播 Carousel                              | `carousel.tsx`          |
| 反馈 | 文字提示 Tooltip                           | `tooltip.tsx`           |
| 反馈 | 加载图标 Spinner                           | `spinner.tsx`           |
| 反馈 | 状态图标 StatusIcon                        | `status-icon.tsx`       |
| 反馈 | 轻提示 Toast                               | `toast.tsx`             |
| 反馈 | 横幅 Banner                                | `banner.tsx`            |
| 反馈 | 公告条 AnnouncementBar                     | `announcement-bar.tsx`  |
| 反馈 | 对话框 Dialog                              | `dialog.tsx`            |
| 反馈 | 加载 Loading                               | `loading.tsx`           |
| 反馈 | 骨架屏 SkeletonGroup、SkeletonBlock        | `skeleton.tsx`          |
| 反馈 | 整页状态 PageState                         | `page-state.tsx`        |
| 反馈 | 进度条 ProgressBar                         | `progress-bar.tsx`      |
| 反馈 | 环形进度 ProgressRing                      | `progress-ring.tsx`     |

按文件名引用，例如 `button.tsx` 是 `@ui/web/button`。`packages/web/src/common/` 里的也这样引用，`parts/` 里的只给组件内部用。

包里不带品牌标志、支付方式标志，应用自己放，收哪些、怎么放见[标志和商标](../logos.md)。

## 放东西的位置

和移动端一样，组件库只给控件和容器，成品由项目自己拼。组件管外框、行为和读屏，里面放什么由页面定，放东西的位置和移动端同名。没列的只有一段文字或一个图标。

| 组件              | 放东西的位置                                                                        | 管什么                                                     |
| ----------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `Card`            | `header`、`children`（`CardTitle`）、`footer`、`actions`                            | 白色面板、选中的描边，写了 `href` 整张能点                 |
| `ListRow`         | `leading`、`children`、`trailing`                                                   | 一行里左、中、右怎么排，没有底色和留白                     |
| `TextField`       | `icon`、`leading`、`trailing`                                                       | 标题、说明、错误，清除                                     |
| `SearchField`     | `trailing`，放提交的 `Button`                                                       | 放大镜、清除、组字时不提交                                 |
| `Field`           | `children`、`trailing`                                                              | 标题在上、说明和错误在下，读屏一起念。应用自己拼表单项时用 |
| `ChoiceCards`     | 里面放 `ChoiceCard`：`leading`、`title`、`description`、`children`                  | 单选或多选、键盘、选中的描边                               |
| `DropZone`        | `children`、`footer`                                                                | 点选、拖进来、检查格式大小和个数，虚线框                   |
| `SiteHeader`      | `leading`、`children`（`HeaderNav`）、`trailing`                                    | 固定在上边，滚动后变白底，盖在照片上换颜色，大菜单的展开   |
| `MegaMenu`        | 里面放 `MegaMenuGroup`、`MegaMenuLink`（`leading`、`children`）、`Card`             | 面板多宽、和谁对齐，方向键，点了里面的链接自己收起         |
| `Drawer`          | `trigger`、`header`、`children`（`DrawerMenu` 等）、`footer`                        | 手机上铺满，平板起从右边滑出，点了链接自己收起             |
| `SideNav`         | 里面放 `SideNavGroup`、`SideNavItem`、`SideNavBranch`（都有 `leading`、`trailing`） | 停在导航下面，正在看的那条滚到看得见，所在的一组自己展开   |
| `Accordion`       | 里面放 `AccordionItem`：`title`、`trailing`、`children`                             | 展开收起，页内查找能找到收起的                             |
| `Avatar`          | `icon`、`badge`                                                                     | 图片没加载出来时换成姓名的第一个字，角标外面描一圈底色     |
| `AvatarGroup`     | 里面放 `sm` 的 `Avatar`                                                             | 叠在一起、多的写成 +N，读屏念成一句                        |
| `Timeline`        | 里面放 `TimelineItem`：`leading`、`aside`、`children`                               | 圆点和连线，平板起左边单独一列                             |
| `StepCards`       | 里面放 `StepCard`：`leading`、`children`                                            | 自动编号，手机上竖着排、平板起横着排                       |
| `StatGroup`       | 里面放 `Stat`：`value`、`unit`、`label`、`footer`                                   | 白色面板、平分宽度                                         |
| `CompareTable`    | 每一列的 `title`、`description`、`action`，每一格                                   | 手机上一次看一列，页内查找能找到没显示的                   |
| `SkeletonGroup`   | 里面放 `SkeletonBlock`                                                              | 一明一暗，读屏只念一次                                     |
| `PageState`       | `icon` 或 `illustration`、`title`、`message`、`actions`                             | 圆底的颜色 `tone`、几级标题                                |
| `Banner`          | `title`、`message`、`actions`                                                       | 状态的颜色和图标，传了 `onClose` 才有关闭，收起            |
| `AnnouncementBar` | `children`、`actions`                                                               | 通栏的一条，传了 `onClose` 才有关闭，收起                  |
| `Dialog`          | `title`、`message`、`error`、`children`、`actions`                                  | 焦点、提交中转圈和锁住、失败时留着                         |
| `toast`           | 第二个参数里的 `action`，放一个 `Button`                                            | 停多久、几条怎么叠。点了 `action` 先关掉这一条             |

`IconButton` 的 `badge` 放 `Badge`；`Tabs`、`Chip`、`SegmentedControl` 每一项的 `badge` 放数量或一两个字，字会小一号。

要改组件的样子，`className` 改最外层，`classNames` 改里面的部位，都能盖掉组件自己的。网站有断点，组件里带断点的那一份，要写同样的断点才换得掉，例如 `p-6 ui-tablet:p-8`。看得见的固定文字（“上一页”“复制”“重试”）都有参数能换。

整张能点的卡片写 `href` 或 `onClick`，标题用 `CardTitle`：链接就放在标题上，铺满整张，读屏只念标题，按 Tab 只停一次。卡片里另外的按钮照样单独点：

```tsx
<Card
  as="article"
  href="/blog/1"
  header={<img src={cover} alt="" className="h-52 w-full object-cover" />}
  actions={<IconButton icon={<Bookmark />} label="收藏" size="sm" />}
>
  <CardTitle>标题</CardTitle>
</Card>
```

点一下选中的卡片写 `onClick` 和 `selected`。自己拼的整块能点用 `ActionTarget` 加 `stretched`，里面别的按钮写 `relative z-1`。

对话框的按钮放在 `actions` 里，次要的写在前面：

```tsx
<Dialog
  open={open}
  onOpenChange={setOpen}
  alert
  title="注销账号？"
  message="账号里的资料和记录会全部删除，不能恢复。"
  onSubmit={remove}
  actions={
    <>
      <DialogClose>取消</DialogClose>
      <DialogSubmit variant="danger">注销账号</DialogSubmit>
    </>
  }
/>
```

几处要自己拼的，展示应用的 `src/layouts/` 里有写好的：

- 顶部导航见 `site-bar.tsx`：入口写成一份数据，桌面上横着排，窄了收进抽屉，大菜单右边的推荐是一张 `Card`。
- 侧边目录在窄屏上收成一个按钮，点开是对话框，见 `docs-nav.tsx`。
- 公告条手机上换成短一点的说法，见 `sale-notice.tsx`。
- 更新日志的一条、对比表的一个方案、带标题的步骤，见 `blocks/` 里的 `update-item.tsx`、`plan-column.tsx`、`steps.tsx`。

自己写的东西放进大菜单，里面的链接用 `NavLink`、`Link` 或写了 `href` 的 `Card`，点了会自己收起。

## 不在组件库里的成品

名字说的是内容的组件不进组件库，由应用用控件和容器拼。下面 16 个原来在组件库里，现在在展示应用的 `src/components/`，在“组合”入口里看，项目照自己的内容改着用：

| 用处       | 文件                                                                         | 用什么拼的                                                                                                      |
| ---------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 标志       | `brand-logo`、`payment-logo`（图在 `payment-logo-images.ts`）、`logo-wall`   | 自己画的。标志的规则见[标志和商标](../logos.md)                                                                 |
| 内容和介绍 | `content-card`、`feature-card`、`testimonial`、`team-member`、`prev-next`    | 前四个的面板用 `Card`，图标、头像旁边带几行字的用 `ListRow`；上下篇是两个 `NavLink`                             |
| 价格和下载 | `pricing-card`、`download-button`、`qr-code`                                 | 价格卡用 `Card`，推荐的一档写 `selected`；下载按钮用 `NavLink`，要带 `download`                                 |
| 订阅和上传 | `subscribe-field`、`file-upload`（文件大小怎么写在 `file-size.ts`）          | 圆头的框用 `TextField` 的 `classNames`，按钮放 `trailing`；上传用 `Field`、`DropZone`、`ListRow`、`ProgressBar` |
| 页脚和提示 | `site-footer`（语言菜单是 `language-menu`）、`cookie-consent`、`share-guide` | 语言菜单用 Base UI 的 `Menu`，分享引导用它的 `Dialog`；焦点和动效用下面的零件                                   |

为了拼它们，包里多开放了几样零件，都按包名引用：

- `field`：`Field` 是上面说的表单项外框。里面放 Base UI 的控件或者 `DropZone`，出错、禁用的样子跟着它；禁用时里面的按钮、链接一起禁用。
- `motion`：自己拼浮层时的动效。`popMotion` 是小面板，`coverMotion` 是盖住整屏的一层，`riseMotion` 是一直留在页面里、用 `data-shown` 说明在不在的那种。

整块会消失的内容（横幅、Cookie 提示）关掉以后，键盘焦点要回到原来的地方，用基础库的 `useFocusReturn`，从 `@ui/base-web/focus-return` 引用，传 `keyboardOnly: true`。

固定在页面底部的一块（Cookie 提示这种）出现时，把自己的高度写进 `<html>` 上的 `--ui-bottom-space`，回到顶部会往上让；再写上 `data-dialog` 和 `data-open`，手机上的轻提示会换到屏幕顶部，不挡它的按钮。要再固定一样东西在页面上（例如客服按钮），层级排在它们中间：回到顶部 30、顶部导航 40、Cookie 提示 45、对话框和菜单 50、轻提示 60。

自己写的标志用 `bg-(--ui-logo-bg)`、`text-(--ui-logo-text)`，放在照片、品牌色上才会跟着换颜色。
