# 桌面端：组件清单

设计稿里的都写好了。只有两样由系统画，没有组件：macOS 屏幕顶部的菜单栏，和系统通知。按文件名引用，例如 `table.tsx` 是 `@ui/desktop/table`。

| 分类 | 组件                                   | 文件                    |
| ---- | -------------------------------------- | ----------------------- |
| 窗口 | 窗口框架 WindowFrame                   | `window-frame.tsx`      |
| 窗口 | 标题栏 TitleBar                        | `title-bar.tsx`         |
| 窗口 | 窗口控制按钮 WindowControls            | `window-controls.tsx`   |
| 窗口 | 工具栏 Toolbar                         | `toolbar.tsx`           |
| 窗口 | 悬浮工具条 FloatingBar                 | `floating-bar.tsx`      |
| 窗口 | 悬浮面板 FloatingPanel                 | `floating-panel.tsx`    |
| 窗口 | 状态栏 StatusBar                       | `status-bar.tsx`        |
| 窗口 | 分栏拖拽条 Splitter                    | `splitter.tsx`          |
| 窗口 | 滚动条 ScrollBar                       | `scroll-bar.tsx`        |
| 窗口 | 菜单栏 MenuBar                         | `menu-bar.tsx`          |
| 窗口 | 右键菜单 ContextMenu                   | `context-menu.tsx`      |
| 窗口 | 下拉菜单 DropdownMenu                  | `dropdown-menu.tsx`     |
| 窗口 | 托盘菜单 TrayMenu                      | `tray-menu.tsx`         |
| 基础 | 按钮 Button                            | `button.tsx`            |
| 基础 | 图标按钮 IconButton                    | `icon-button.tsx`       |
| 基础 | 拆分按钮 SplitButton                   | `split-button.tsx`      |
| 基础 | 分段按钮 SegmentedControl              | `segmented-control.tsx` |
| 基础 | 按键提示 Kbd                           | `kbd.tsx`               |
| 基础 | 链接 Link                              | `link.tsx`              |
| 基础 | 分割线 Divider                         | `divider.tsx`           |
| 基础 | 品牌标志 BrandLogo                     | `brand-logo.tsx`        |
| 基础 | 支付方式标志 PaymentLogo               | `payment-logo.tsx`      |
| 表单 | 文本框 TextField                       | `text-field.tsx`        |
| 表单 | 搜索框 SearchField                     | `search-field.tsx`      |
| 表单 | 多行文本 TextArea                      | `text-area.tsx`         |
| 表单 | 密码框 PasswordField                   | `password-field.tsx`    |
| 表单 | 数字框 NumberField                     | `number-field.tsx`      |
| 表单 | 快捷键录入 HotkeyField                 | `hotkey-field.tsx`      |
| 表单 | 复选 Checkbox                          | `checkbox.tsx`          |
| 表单 | 单选 Radio                             | `radio.tsx`             |
| 表单 | 开关 Switch                            | `switch.tsx`            |
| 表单 | 滑块 Slider                            | `slider.tsx`            |
| 表单 | 选择框 SelectField                     | `select-field.tsx`      |
| 表单 | 选项面板 OptionPanel                   | `option-panel.tsx`      |
| 表单 | 组合框 ComboBox                        | `combo-box.tsx`         |
| 表单 | 日期框 DateField                       | `date-field.tsx`        |
| 表单 | 日历 Calendar                          | `calendar.tsx`          |
| 表单 | 颜色框 ColorField                      | `color-field.tsx`       |
| 表单 | 色板 ColorPanel                        | `color-panel.tsx`       |
| 导航 | 侧边栏 Sidebar                         | `sidebar.tsx`           |
| 导航 | 标签页 Tabs                            | `tabs.tsx`              |
| 导航 | 文档标签 DocumentTabs                  | `document-tabs.tsx`     |
| 导航 | 面包屑 Breadcrumb                      | `breadcrumb.tsx`        |
| 导航 | 命令面板 CommandPalette                | `command-palette.tsx`   |
| 展示 | 列表项 ListItem                        | `list-item.tsx`         |
| 展示 | 树 Tree                                | `tree.tsx`              |
| 展示 | 表格 Table、表格行 TableRow            | `table.tsx`             |
| 展示 | 卡片 Card                              | `card.tsx`              |
| 展示 | 宫格 Grid                              | `grid.tsx`              |
| 展示 | 设置项 SettingRow、设置组 SettingGroup | `setting-row.tsx`       |
| 展示 | 折叠面板 Accordion                     | `accordion.tsx`         |
| 展示 | 属性面板 PropertyPanel                 | `property-panel.tsx`    |
| 展示 | 头像 Avatar                            | `avatar.tsx`            |
| 展示 | 头像组 AvatarGroup                     | `avatar-group.tsx`      |
| 展示 | 标签 Tag                               | `tag.tsx`               |
| 展示 | 徽标 Badge                             | `badge.tsx`             |
| 展示 | 拖放区 DropZone                        | `drop-zone.tsx`         |
| 展示 | 文件项 FileItem                        | `file-item.tsx`         |
| 展示 | 传输面板 TransferPanel                 | `transfer-panel.tsx`    |
| 展示 | 消息气泡 MessageBubble                 | `message-bubble.tsx`    |
| 展示 | 消息输入栏 MessageInput                | `message-input.tsx`     |
| 展示 | 会话提示 ChatNotice                    | `chat-notice.tsx`       |
| 反馈 | 轻提示 Toast                           | `toast.tsx`             |
| 反馈 | 横幅 Banner                            | `banner.tsx`            |
| 反馈 | 对话框 Dialog                          | `dialog.tsx`            |
| 反馈 | 浮层 Popover                           | `popover.tsx`           |
| 反馈 | 文字提示 Tooltip                       | `tooltip.tsx`           |
| 反馈 | 进度条 ProgressBar                     | `progress-bar.tsx`      |
| 反馈 | 环形进度 ProgressRing                  | `progress-ring.tsx`     |
| 反馈 | 加载图标 Spinner                       | `spinner.tsx`           |
| 反馈 | 加载 Loading                           | `loading.tsx`           |
| 反馈 | 骨架屏 Skeleton                        | `skeleton.tsx`          |
| 反馈 | 状态图标 StatusIcon                    | `status-icon.tsx`       |
| 反馈 | 整页状态 PageState                     | `page-state.tsx`        |

`parts/` 里的只给组件内部用，不对外。`common/` 里的和组件一样引用，页面常用到这几个：

| 用来做什么                 | 从哪里引入                                                            |
| -------------------------- | --------------------------------------------------------------------- |
| 先问一句再做、轻提示       | `dialog` 的 `confirm()`，`toast` 的 `toast`                           |
| 接快捷键                   | `use-shortcut` 的 `useShortcut()`、`useShortcuts()`                   |
| 现在是哪个系统、窗口有多宽 | `platform` 的 `usePlatform()`、`useWindowWidth()`、`PlatformProvider` |
| 页面里哪一块能拖动窗口     | `lib` 的 `dragArea`，里面能点的写 `noDrag`                            |
| 底部按钮按平台换先后       | `action-row` 的 `ActionRow`                                           |
| 今天是哪天，日期怎么加减   | `date`                                                                |
| 铺满一块的图，没有图时占位 | `image-fill` 的 `ImageFill`                                           |
| 文件名，太长时截掉中间     | `file-label` 的 `FileLabel`                                           |
| 改名的输入框               | `rename-field` 的 `RenameField`                                       |
| 接住拖进来、粘贴的文件     | `use-files-drop` 的 `useFilesDrop()`                                  |

## 检查过什么

- 只在 Mac 上检查过：Chrome 里看过浅色、深色、高对比度和键盘操作，Safari 的内核里试过列表、宫格、树和右键菜单，Electron 的真窗口里看过圆角、影子、拖动和菜单。
- Windows 的样子和按键也是在 Mac 上看的，还没在真的 Windows 上跑过。Tauri 和读屏软件也没试过。

## 用之前要知道的

- 组件不知道外面是 Electron、Tauri 还是浏览器。窗口有没有焦点自己看得到，全屏、窗口按钮和 macOS 圆钮的位置通过 `WindowFrame` 的参数接，见[接到外壳](shell.md)。
- 表格、列表、树和宫格的选中、改名和拖动是同一套参数，写在 `parts/use-collection.ts` 的 `CollectionProps` 里，几千行也不用另加虚拟滚动的库。排序、筛选和改完后的保存由页面做。
- 列表里的一行，只有图标和文字的用 `ListItem`；要放头像、图片、徽标的用 `ListRow`，里面写 `ListTitle` 和 `ListDescription`，改名、整行能点都由 `ListTitle` 接。
- 树里的文件自己传 `icon`，不传都是一张白纸；文件夹的图标跟着展开、收起换，由树画。
- 卡片的名称写 `CardTitle`，整张能点时链接就是它。一批里能选、能拖的放进 `Grid`，格子里放 `Card` 或 `GridItem`，选中、改名的样子它们自己从 `Grid` 读，不用传。
- 菜单、按钮、工具栏和命令面板里各项的 `shortcut` 只是写出来，按键用 `useShortcut()` 另外接。搜索框、前进后退、打开命令面板的那一个，写了就能按。
- 侧边栏由 `SidebarGroup` 和 `SidebarItem` 拼成：一直看得到的主导航放 `pinned`，其余的放在里面一起滚动。收成图标栏时，项、组和徽标自己换样子；自己写的部件用 `useSidebarCollapsed()` 判断。
- 对话框的按钮放 `actions`，用 `ActionRow` 排：提交的写 `DialogSubmit`，点了执行 `onSubmit`；别的写 `DialogClose`。转圈、等结果时锁住由它们自己做。`DialogSubmit` 写了 `variant="danger"` 的，焦点先停在“取消”上，回车也等于取消。
- 对话框里的必填由页面判断：`onSubmit` 里把报错交给输入框的 `error`，再返回 `false`，对话框留着，焦点停到第一个出错的格子。
- 多行文本的框里还能放东西：`header` 在文字上面，`footer` 在下面，写了 `grow` 就跟着内容变高。聊天的输入栏就是这样拼的。
- 浮在内容上面的一块用 `FloatingPanel`：传了 `header` 就能收成一行，收起按钮用 `FloatingPanelToggle`；一会儿有一会儿没有的传 `open`，出现、离开和焦点它自己管。没有标题栏的小窗口，例如托盘面板、便签，最外面一层也是它。
- 拖进来、粘贴进来的文件只检查格式和大小，交给页面的是浏览器的 `File`。要文件在磁盘上的位置，由外壳取。
- 日期的值是不带时区的字符串，和管理后台[相同](../admin/components.md#用之前要知道的)。
- 支付方式标志和品牌标志收哪些、怎么换，见[标志和商标](../logos.md)。
