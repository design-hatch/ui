# 共用约定

各端都要遵守。只和一个端有关的见[移动端](mobile/conventions.md)、[管理后台](admin/conventions.md)、[网站](web/conventions.md)、[桌面端](desktop/conventions.md)的约定。

## 命名和样式

- 组件、变体和状态的英文名与设计稿一致。
- 颜色、圆角、字号、影子只用主题里的类名，不写死数值。只有第三方标志和支付方式标志例外，颜色照官方文件写死，在 `catalog.ts` 里标上 `officialColors`。类名都带 `ui-` 前缀，例如 `color-brand-solid` 对应 `bg-ui-brand-solid`、`radius-xl` 对应 `rounded-ui-xl`，这样装进已有项目时不会和它的主题重名。间距直接用 Tailwind 自带的，数值相同；字重和控件高度用变量，移动端见[从外面定制](mobile/conventions.md#从外面定制)，另外三个端见[管理后台、网站、桌面端的组件](#管理后台网站桌面端的组件)。
- 用品牌色画的细线、小圆点，上面没有文字时用 `border-selected`，例如 `bg-ui-border-selected`，不用 `brand-solid`：它在深色下、换成亮的品牌色以后都太淡。
- 高度写成最小高度，文字换行时跟着长高。
- 传进组件的 `className` 只用来排布，例如 `flex-1`。移动端要改局部样子时用 `classNames` 指到部位，见[从外面定制](mobile/conventions.md#从外面定制)。

## 叠在角上的徽标

头像、图标按钮的 `badge` 放在哪里，四个端用同一条规则：

- 圆点：头像上圆心落在圆边上，斜 45°；图标按钮上在图标的右上角。
- 数字和字：右边不动，变宽时往左长，不碰到旁边的东西。头像上放在字的上方，右下角的放在下方，不盖住字；图标按钮上压住图标顶上 3，一位数的圆心对着图标的右边。32、40 的头像上会高出 5 到 10，行排得很紧时会碰到分隔线。
- 数字和头像上的圆点外面描一圈 2，把它们和头像、图标分开。图标按钮上圆点的外圈各端自己定。
- 24 的放不下字：有数字或字的变成圆点，灰的不画，读屏照样念原来的字。网站和移动端最小的是 32，用不到。
- 头像和图标按钮只认得 `Badge` 是不是圆点。管理后台、网站、桌面端自己画的圆点加上 `data-dot`，移动端自己画的、包过一层的都按数字放。

数值写在各端的 `avatar.tsx` 和 `icon-button.tsx` 里，头像一种大小一组。徽标的高度、头像的字号改了，要跟着重新算。

## 管理后台、网站、桌面端的组件

参数怎么设计和移动端相同，先看[移动端的约定](mobile/conventions.md#组件的参数)。这一节写和移动端不同的地方。

### 放在哪种底上

容器写一个 `ground-ui-*` 类名，说明自己是哪种底；里面的组件读变量，自己换颜色。应用自己写的容器也一样写，不用再给输入框、按钮一个个传开关。

| 类名                | 是什么                           |
| ------------------- | -------------------------------- |
| `ground-ui-page`    | 页面色，没写时默认是它           |
| `ground-ui-surface` | 白色的面板、卡片                 |
| `ground-ui-raised`  | 浮起来的面板：菜单、浮层、对话框 |
| `ground-ui-sunken`  | 凹陷的底色                       |
| `ground-ui-image`   | 封面图、地图这类还要看清楚的图   |
| `ground-ui-media`   | 铺满的照片、视频，字是白的       |
| `ground-ui-brand`   | 实的品牌色，字是白的             |

| 变量                                                                      | 谁用                                                                                     |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `--ui-ground`                                                             | 要和底色一样的：叠着的头像的外圈、表格固定的表头和列                                     |
| `--ui-ground-text`                                                        | 直接压在上面的字                                                                         |
| `--ui-field-bg`、`--ui-field-shadow`、`--ui-field-hint`                   | 带框的输入、占位文字                                                                     |
| `--ui-soft-bg`、`--ui-soft-text`、`--ui-soft-shadow`、`--ui-soft-spinner` | 次要按钮，加载时的转圈                                                                   |
| `--ui-avatar-bg`                                                          | 没有图的头像。只有要换的底才有值，写成 `bg-(--ui-avatar-bg,自己的)`                      |
| `--ui-neutral-bg`                                                         | 本来就是灰的小块：灰标签、灰徽标、头像组的“+N”。凹陷底和它们一样灰，放上去要换。写法同上 |
| `--ui-tag-bg`、`--ui-track-bg`                                            | 有颜色的标签；进度条、滑块的轨道。写法同上                                               |
| `--ui-skeleton-bg`                                                        | 骨架                                                                                     |

- 类名只说明是哪种底，不画底色，底色照旧写 `bg-ui-bg-surface`。
- 能跟着断点变：手机上直接放在页面上、平板起有卡片的，写 `ground-ui-page ui-tablet:ground-ui-surface`。
- 一层套一层时以最近的一层为准。不用 `in-data-[…]:` 判断在哪种底上：它认任何一层祖先，白卡片里又有一块页面色时会认错。
- 弹层要自己写 `ground-ui-raised`，不靠触发它的地方。
- 局部用 `dark` 的，把 `ground-ui-*` 写在同一个元素上，变量才会照深色取值。
- 某个端要多加变量时，在自己的 `theme.css` 里给每种底各写一个同名的 `@utility`，Tailwind 会合成一个。几个端都要的加在 `packages/tokens/src/grounds.ts`。

### 禁用往里传

- 外面禁用了，里面能操作的都跟着禁用：输入框禁用时，前后插槽里的按钮点不了，也是禁用的样子，页面不用一个个传。整张卡片、整行、整个表单项能禁用的也一样。
- 只读的不往里传。内容不让改、但后面的“复制”还要能点的，用 `readOnly`，不用 `disabled`。
- 只是标注的不变淡：头像、标签、徽标、进度条。
- 网站和桌面端用 `<fieldset disabled>` 包住插槽，不用 context，在服务端渲染也对。它管不到链接，链接用 `@ui/base-web/locked` 的 `useLocked` 看自己在不在里面。管理后台要让链接、开关这些一起变，用 `parts/disabled.ts` 的 `Disabled` 和 `useDisabled`。

### 从外面定制

- 控件高度写 `min-h-ui-control-xs` 到 `-xl`（24、32、40、48、56），字重写 `font-ui-regular`、`-medium`、`-semibold`、`-bold`，应用覆盖 `--height-ui-control-*`、`--ui-font-weight-*` 就能整体换。只有一个端用的高度写在那个端的 `theme.css`。
- `className` 改最外层，用 `mergeClasses` 接，冲突时应用写的生效。只有一层的组件（按钮、标签）这样就够；分几层的再给 `classNames`，部位名字和移动端相同，放内容的那块叫 `content`。最外层不在 `classNames` 里再起一个名字。
- 盖在页面上的对话框、抽屉没有 `className`，面板用 `classNames.panel` 改。
- 带断点、窗口失去焦点这类条件的样子各算各的：组件里写了 `ui-tablet:p-8`，外面写 `p-4` 只换掉手机上的，两个都要换就都写。
- 看得见的文字给带默认值的参数。只给读屏念的、报错的句子先写在组件里，不留参数。

### 几个统一的写法

- 按钮、标签的文字用 `children`，只有图标的控件用 `label` 给读屏。浮层的开关是 `open`、`onOpenChange`。
- 放文字的插槽不分字符串和节点：网页上字样写在外面那层，里面的字自己继承，放 `<span>`、链接也对。
- 提示用户的几种（横幅、整页状态、对话框、确认框、通知），标题下面那一行叫 `message`；卡片、列表、表单项、页头的叫 `description`。
- 整页状态和空状态是同一个组件 `PageState`，放在小地方用 `size="sm"`。
- 选项上的数字和圆点都放 `badge`，不另设 `count`；标题后面的标签、状态也放 `badge`。
- 一行的结尾：一直在的（数字、时间）放 `trailing`，鼠标停上去、键盘停进来才出现的操作放 `actions`。
- 对话框的按钮放 `actions`。提交的用 `DialogSubmit`，关闭的用 `DialogClose`，它们读对话框的状态，自己转圈、自己锁住。
- `Dialog`、`Drawer` 收 `onSubmit`：做完自己关，返回 `false` 就留着让人再试，返回 Promise 时等它完成。抛出错误也留着，但会当成程序出错上报。确认框的 `onConfirm` 一样。
- 整张能点的卡片：`Card` 收 `href`、`onClick`，标题用 `CardTitle`，读屏只念标题，按 Tab 只停一次。带标题行的卡片收 `title`，那一行的部位叫 `heading`，`header` 是铺在上边的插槽。
- 自己拼的整块能点：点的那一处用 `common/action-target` 的 `ActionTarget` 加 `stretched`，里面别的按钮写 `relative z-1`。
- 列表、宫格把选中、改名、拖放告诉里面的格子，格子自己读，页面不一个个传。
- 一排工具要整排量宽度、放不下的收进菜单，这种也可以收数组。
- 站内链接由最外层的 `LinkProvider` 交给路由，组件只收 `href`。
- 菜单、步骤、标签页这类每一项都很短的收 `items` 数组；表单里选一个值的收 `options`；每一项里能放别的东西的，放子组件，例如 `TimelineItem`、`DescriptionItem`。

同名的组件，几个端用一样的名字，各端要多几样照自己的来：

| 用在哪里                   | 名字                                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 表单项 `Field`             | `label`、`hideLabel`、`description`、`error`、`required`、`disabled`，标题行右边 `trailing`；输入框的 `trailing` 在框里，标题右边的叫 `labelTrailing` |
| 文本框 `TextField`         | 前后的位置 `leading`、`trailing`，只放一个图标的简写 `icon`                                                                                           |
| 拖放区 `DropZone`          | `title`、`description`、`error`；里面全换掉用 `children`，可以是收 `{ dragging }` 的函数                                                              |
| 进度 `ProgressBar`         | `value`、`label`、`hideLabel`、`result`、`detail`；圆的是 `ProgressRing`                                                                              |
| 头像 `Avatar`              | `image`、`icon`、`badge`、`badgePosition`；头像组的 `children` 放 `Avatar`                                                                            |
| 徽标 `Badge`               | `count`、`max`、`text`、`tone`，都不传是圆点；`IconButton` 的徽标放 `badge`                                                                           |
| 标签页 `Tabs`              | `items`，每一项有 `label`、`icon`、`badge`、`disabled`                                                                                                |
| 步骤 `Steps`               | `items`，每一项有 `title`、`description`                                                                                                              |
| 菜单、折叠面板的每一项     | 右边的内容放 `trailing`                                                                                                                               |
| 浮着的面板 `FloatingPanel` | `open`、`header`、`children`、`collapsed`、`onCollapsedChange`，名称写 `aria-label`                                                                   |
| 骨架屏                     | 只有 `SkeletonGroup`、`SkeletonBlock`，形状由页面摆                                                                                                   |

## 参数的类型和注释

- 参数的结构不写在函数签名里，在函数上方单独定义成 `type`，函数自己的注释留在函数上面。不然要先读完一长串字段才看得到函数体。对外的、只在文件里用的都算，一行就写完的可以留在签名里。
- 组件的叫 `<组件名>Props`，例如 `ListGroupProps`；普通函数的参数叫 `<函数名>Params`，返回的结构一行写不完时也提出来，叫 `<函数名>Result`；移动端基础库对外的 hook 收的设置叫 `<名字>Options`。已经有意思相同的类型就直接用，不再定义一个。
- 函数导出的，类型也导出；只在文件里用的不导出。
- 几个组件共用的那部分属性另起名字，例如 `ChoiceProps`，不占用某个组件的 `<组件名>Props`。
- 类型用 `type`，不用 `interface`：不少组件的参数是几种里选一种，`interface` 写不出来。
- 注释只写看名字和类型看不出来的：什么时候用、有什么限制、要和什么配套、是不是只给读屏念。`title`、`disabled`、`children` 这类一看就懂的不写，不为了凑齐每个都写一句。移动端的基础库和组件库要求更严，每个字段都写，见[移动端的注释](mobile/conventions.md#注释)。
- 注释用 `/** */` 写在字段上面，这样编辑器里能看到。

## 文件和依赖

- 整个文件的说明写在最上面，在第一条语句前面。管理后台、网站、桌面端的旧文件还写在第一条语句后面，改到哪个文件就挪上去。
- 组件能用的依赖写在包的 `package.json` 的 `peerDependencies` 里，由应用安装。只有个别组件用的大依赖，再在 `peerDependenciesMeta` 里标成可选，用不到的应用就不用装。
- 管理后台、网站、桌面端的包里，源码之间的引用带 `.ts`、`.tsx` 后缀，打包时换成 `.js`：网站要在服务端渲染，Node 直接读包时不带后缀的找不到。漏写的 `pnpm check` 会报。
- 脚本和配置都用 TypeScript，由 Node 直接运行，不加 JS 文件，`pnpm check` 会拦住。Node 只是把类型去掉，所以不用 `enum` 这类要编译的写法。`postcss.config.json` 是例外：Expo 不认 TS 写的 PostCSS 配置，内容又只是数据，所以写成 JSON。

## 展示应用里的页面

组件示例用来看一个组件的各种样子，页面用来看它们拼在一起对不对，两边都留着。

- 名字和画板一致，写成 `<布局>_<状态>`，例如 `详情_图文详情 · 已报名`。`src/layouts/names.ts` 列出全部的名字，`src/layouts/screens/` 每类布局一个文件，做好一屏就在那里加一行，目录里才能点开。
- 页面不引用路由，换页和数据都由外面传进来，包括“今天”和表单里填好的内容。数据的类型写在页面文件里。以后要给项目用，不用拆。
- 拼页面时发现组件不够用，先看设计怎么写，再改组件，不在页面里另做一套。
