# 桌面端：展示应用

代码在 `apps/showcase-desktop/src/`，用 Vite + React。`demos/` 放组件的示例，`combos/` 放矩阵和成品的示例，`components/` 放用组件拼的成品，`layouts/` 放页面，照 `design/desktop/desktop-layouts.pen` 拼。

## 谁能引用谁

按用处分目录，引用只朝一个方向，`pnpm check` 会查。组件哪里都能引用，表里只写展示应用自己的文件：

| 目录               | 放什么                                                                  | 能引用                                        |
| ------------------ | ----------------------------------------------------------------------- | --------------------------------------------- |
| `components/`      | 用组件库拼的成品，不属于哪一屏                                          | 组件、同目录的文件                            |
| `combos/`          | “组合”入口：矩阵，成品的登记和示例                                      | `components/`、`samples/`、根目录的 `row.tsx` |
| `layouts/`         | 页面，和页面自己的部件、逻辑                                            | 组件、`components/`、同目录的文件             |
| `samples/`         | 示例数据，和假装连服务器的 `fake-request.ts`                            | 页面和成品里的类型、常量                      |
| `layouts/screens/` | 每类布局的登记，和 `*-window.tsx`：把示例数据、窗口外框、换屏接到页面上 | 页面、`components/`、`samples/`、`stage/`     |
| `stage/`           | 窗口外面的东西，见下面                                                  | 页面里的命令表、`components/`                 |
| `demos/`           | 组件示例                                                                | `components/`、`samples/`、根目录的 `row.tsx` |

根目录放展示应用自己的外壳。

## 矩阵

组件各自的示例只看它自己，矩阵看的是放在一起：容器 × 能放进去的东西 × 底色 × 选中和禁用。在“组合”入口的最前面，地址是 `/component/in-rows` 这样。

| 名字          | 排的是什么                                                                                         | 能换的                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `on-surfaces` | 窗口底色、白卡片、浮起来的面板、凹陷底上各放同一批控件；图片上只放自己带底色的                     | 不用换，五块都列着                                                      |
| `in-rows`     | 列表行：前面四种 × 后面十一种，单行和双行；侧边栏展开和收起的一项，菜单项，控件行                  | 平时、选中、禁用                                                        |
| `in-cards`    | 卡片：名称前后、右上角、封面、底下一行各放不放，里面放输入框、列表、横幅；宫格的一格，宫格里放卡片 | 面板、能点、选中、禁用                                                  |
| `in-bars`     | 标题栏九种放法，工具栏六种，状态栏、悬浮工具条各两种；macOS 和 Windows 都列着                      | 窗口有没有焦点                                                          |
| `in-fields`   | 文本框：前面四种 × 后面九种；选择框、组合框、数字框、日期框、多行文本                              | 空、已填、出错、禁用、整组禁用、只读；白卡片、窗口底色、凹陷；高 32、40 |
| `with-badges` | 六种徽标和数字是 0 的 × 图标按钮、头像、标签页、分段按钮、列表行、侧边栏、工具栏的标题             | 五种底色                                                                |
| `in-panels`   | 对话框、浮层、悬浮面板里放同一批内容，托盘菜单上面放三种                                           | 点按钮打开                                                              |
| `in-tables`   | 单元格里放十八种东西，靠左、靠右各一列                                                             | 平时、选中、禁用、加载中；一行 44、36                                   |

- 登记在 `combos/matrices.ts`，一个矩阵一个文件，放在 `combos/matrices/` 里，名字和登记的一样。几个矩阵共用的部件在 `combos/matrix.tsx`：`Axis` 是上面换状态的那一行，`Case` 是带小字说明的一格，`Swatch` 画出一种底色并告诉里面。
- 里面的控件不传说明“放在哪里”的开关，让它们自己跟着容器变，看的就是这个。只列能放进去的：图片上没有底色，没有自己垫底的东西不列。
- 加了容器，或者容器多了一个插槽，把它加进对应的矩阵；加了要读底色、禁用的控件，放进 `on-surfaces`、`in-rows` 和 `in-tables`。
- 每个矩阵看三种宽度：窗口默认的 1104，最小的 720，还有 552，相当于默认大小放大到 200%。两个平台、浅色深色、窗口没有焦点（`?inactive=1`）都看，再在 Windows 高对比度下看一遍。鼠标停着、按住和键盘焦点不加开关，用调试接口的 `CSS.forcePseudoState` 加到一整屏上再截。

## 成品

- `components/` 相当于项目自己的 `components/`，换个项目能原样拿走，所以不引用示例数据、页面和路由，时间、大小这类文字由页面写好再传进来。清单见[组件清单](components.md#不在组件库里的成品)。只有一个页面用的拼法写在那个页面旁边。
- 新加一个成品：源码放 `components/`，在 `combos/products.ts` 里登记，示例放 `combos/products/` 里同名的文件。三处对不上、和组件重名，`pnpm check` 会报。
- 拼不出来是组件库缺口子，先给容器补插槽、给控件补参数，不在成品里绕过去。

## 页面

命名、登记和不引用路由这几条各端相同，见[共用约定](../conventions.md#展示应用里的页面)。桌面端另外这些：

## 地址和台子

- 每一屏有两个地址：`/layout/主窗口_双栏` 只有这一屏，装进项目就是这个样子；`/window/主窗口_双栏` 把它放进一个能拖动大小的窗口，可以换平台、深浅色，看没有焦点时的样子。
- 地址后面写 `?platform=windows`、`?scheme=dark`、`?inactive=1`，一打开就是那个样子，不看以前选的。
- 每一屏多大、能不能改大小，写在 `stage/screen-setup.ts`，没写的和主窗口一样。
- `stage/` 是窗口外面的东西：桌面、任务栏、macOS 屏幕顶部的菜单栏。真的应用里都由系统画，不要抄进项目。

## 窗口外框

- 主窗口用 `app-window.tsx`，登录、更新、偏好设置这类大小固定的用 `small-window.tsx`。各屏从 `screens/` 里的 `in-window.tsx`、`in-small-window.tsx` 开始，只写中间的内容：轻提示和确认框两个都带着，主窗口的还接好了账号、通知和命令面板。启动画面直接放进 `WindowFrame`；托盘菜单、托盘面板、悬浮窗和快速输入自己就是一整个窗口，不套外框。
- 外框长什么样由参数决定：没有侧边栏传 `groups={[]}`；编辑器、画布这种文档窗口传 `title`，左右放着两份的再传 `split`；内容自己又分成列表和详情的传 `threeColumns`；最右边再加一栏用 `inspector`。
- 中间从 `content-column.tsx` 开始，标题行、横幅、卡片和状态栏都有位置。左边一列、右边是选中那一项的详情，用 `list-and-detail.tsx`。
- 选中了几项，工具栏换成批量操作用 `components/selection-toolbar.tsx`。
- 卡片里没有东西可放时：没有搜到用 `no-result.tsx`，没加载出来用 `load-error.tsx`，没有权限用 `forbidden.tsx`，还没有内容的直接写 `PageState`。
- 窗口窄到多少收起什么，都在 `use-window-width.ts`；每一栏能拖多宽在 `pane-widths.ts`。页面里不另写数字。窗口变窄变宽时，写到一半的内容和焦点都不能丢。

## 命令和快捷键

- 应用里能做的事都写在 `commands.tsx` 的 `COMMANDS` 里，快捷键、应用菜单、命令面板和按钮上的提示都从这里取。加一条时，要进应用菜单的写进 `APP_MENUS`，再到 `app-palette.tsx` 补上拼音，漏了类型检查会报。只在一处接的组合键不进这张表，写进 `OTHER_KEYS`，录快捷键时才知道它已经被占了。
- 页面用 `useCommands()` 登记现在能做的，离开时自动撤掉；没有登记的，菜单里是灰的。按钮用 `useCommand()`，和菜单里的同一条一起变灰。右键菜单、按钮的菜单用 `CommandItems` 画。只进命令面板的用 `usePaletteEntries()`。
- 界面上写出来的快捷键用 `useShortcutOf()` 取，不写死：用户可能在偏好设置里改过。

## 换屏和记住的东西

- 换一屏在 `screens/` 里用 `use-go.ts` 的 `useGo()`。要带过去的（搜什么、打开哪个会话）写在第二个参数里，先在 `HistoryState` 里写明；已经在那一屏时又来一次，用 `useCameAgain` 接。
- 归外壳管的（关窗口、全屏、缩放）点了调 `needsShell`，展示应用里没做的调 `notYet`，都在 `not-here.ts`。不留点了没反应的按钮。
- 换一屏再回来还要在的，例如搜索词、筛选、选中的，用 `use-kept.ts`；下次打开应用还要在的，例如栏宽、列表还是网格，用 `use-remembered.ts` 记到本机。
- 几屏共用的状态在 `screens/`：`preference-store.ts` 是偏好设置，`permission-store.ts` 是权限，`update-download.ts` 是正在下载的更新。

## 提交、保存和关窗口

- 交给接口的操作怎么接结果，和[管理后台](../admin/showcase.md#提交和表单)的第一条一样。
- 文档停下 1 秒自动保存，在 `document-store.ts`；画布停下 0.8 秒，在 `use-canvas-save.ts`。没存上的留着、写明原因，再改一下或者点状态栏就重试；画布联网以后自己会再存一次。
- 关窗口、退出前先问正在编辑的那一屏：文档调 `editor-workspace.tsx` 的 `leave()`，画布调 `use-canvas-save.ts` 的 `settle()`，存好、问完才真的关。好几份都没存好的用 `save-dialogs.tsx` 的 `SaveListDialog` 一次列完，每份能单独勾。接法见 `screens/editor-window.tsx`、`screens/editor-canvas.tsx`。
- 不能恢复的操作先问一次，例如删除，写法见 `confirm-remove.ts`；做完就生效，不提供撤销。编辑文字和画布时的撤销不算。

## 示例数据和素材

- 示例里的“今天”是 `samples/now.ts` 的 `NOW`，照设计稿定死。“昨天”“2 小时前”都从它算，前后两次截图才对得上。
- 假装连服务器的用 `samples/fake-request.ts`。在开发者工具里切到离线，就能看到没成功时的样子。
- 搜索、排序、缩放这些不依赖界面的，单独放一个 `.ts` 文件，在根目录的 `test/` 里有测试。测试由 Node 直接运行，所以它们互相引用时带 `.ts`。
- 照片和插画从 `design/desktop/assets/` 复制到 `src/assets/`，用到哪张复制哪张。

## 检查脚本

改完组件或页面，先开着展示应用，再在 `apps/showcase-desktop` 里跑。它们用本机的 Chrome，不弹出窗口：

```bash
node scripts/check-demos.ts dialog popover            # 组件：溢出、读屏名称、按完以后焦点在哪
node scripts/check-screens.ts layout:主窗口_双栏       # 整屏：裁掉的、挡住的、Tab 走一圈、点了没反应的
node scripts/shot.ts --out /tmp/图 --scheme both --platform both button layout:主窗口_双栏   # 截图
```

`compare.ts` 把截图和设计稿拼在一起对照，设计稿的图要先从 `design/desktop/` 导出。每个脚本开头写了参数和查什么。
