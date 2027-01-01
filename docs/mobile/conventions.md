# 移动端：约定

先看[共用约定](../conventions.md)，这里只写移动端另外要注意的。不随风格变的行为写在[行为规格](behavior.md)，由基础库 `@ui/base-native` 实现；组件里要用时从基础库引用，不在组件库里另写一份。

## 组件的参数

组件库只放控件和容器，标准见[什么能进组件库](../structure.md#什么能进组件库)。这一节写参数怎么设计，放在一起才拼得出各种样子。`soft` 的组件都照这个写法改过了，改了什么见[组件清单](components.md#参数都照新标准改过了)；`dense` 还是原来的参数，改到时照这里写。

### 插槽

容器里每个放东西的位置都是插槽，类型是 `ReactNode`，放什么都行。位置的名字各组件统一：

| 名字                  | 位置                                                   |
| --------------------- | ------------------------------------------------------ |
| `children`            | 主体                                                   |
| `leading`、`trailing` | 一行的开头和结尾                                       |
| `header`、`footer`    | 一块的上边和下边                                       |
| `actions`             | 一组操作。容器定它们的排法和宽度，例如对话框里等宽并排 |
| `badge`               | 角标，叠在右上角                                       |

- 文字的位置（`title`、`description`、`value`）也收 `ReactNode`：传字符串用这个位置默认的字样，传节点原样放。
- 控件自己的名字 `label` 一直是字符串。只有图标的控件不收，画面上没有的文字不留参数。
- 不收替应用造组件的配置对象：不写 `primary={{ label, onPress }}`，写 `actions={<Button … />}`。按钮的状态、图标、变体，应用直接写在 `Button` 上，容器不用一样样转交。
- `badge` 里放 `Badge` 时可以一直写着：数字是 0 它不画，容器给角标垫的那一圈底色也跟着不画。放别的东西时，没有要画的就不传。
- 选项型的控件可以收数组：分段控件、标签页、底部标签栏、选择器、索引条。选项是控件自己的一部分，不是放进去的内容。每一项只有 `value`、`label`、`icon`、`disabled` 和 `badge`。
- 简写可以留，只收文字和图标，例如 `ListItem` 的 `title`、`description`、`icon`。简写要能用对外的容器原样拼出来：`ListItem` 就是 `ListRow` 加几行字。应用要多放一样东西时换成容器，不给简写加参数。

### 名字和变体

- 参数的名字和取值说位置和长相，不说内容：角标叫 `badge`，不叫 `unread`、`online`；分割线的缩进写数值，不叫 `inset-media`。
- `variant` 只列长相，例如实心和描边、固定宽度和横向滚动。列的是使用场景的（聊天、搜索、多选；断网、超时），去掉，由应用用插槽拼。
- `pnpm check` 按一张词表查业务词：文件名、导出的名字、参数名和取值、`catalog.ts` 里登记的名字和中文标题，出现“上传、评论、聊天、支付、未读、在线”这类词就报，词表在 `packages/registry-builder/src/boundaries.ts` 的 `BUSINESS_WORDS`（英文）、`CONTENT_WORDS`（只查参数名和取值，例如 `avatar`、`cover`）和 `BUSINESS_TITLES`（中文标题）。图标按图形起名，`icons.tsx` 不查；注释和内部的名字也不查。
- 词表只是一道防线，查不出名字里没有这些词的成品。新加组件还是先过[三关](../structure.md#什么能进组件库)；发现漏掉的词就补进词表。

### 放在一起

容器把环境告诉里面的组件，里面的组件自己适应，应用不用一处处传开关。一共三件事，怎么传见[行为规格](behavior.md#容器告诉内容的三件事)：

| 环境 | 谁给                                                                                                                                                                                       | 谁用                                                                                                                                                 |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 底色 | `Card`、`ListGroup`、`TopBar`、`BottomBar`、`FloatingBar`、`StatGroup`、`DescriptionList`，弹层、对话框、抽屉、下拉筛选的面板（`Sheet`、`Popup`、`SnapSheet`、`Drawer`、`FilterDropdown`） | 输入框、搜索框、选择框、筛选标签、列表分组在白色上换成凹陷底色；描述列表在白色上去掉自己的底色和影子；图标按钮在图片上垫上底，角标外面那一圈跟着底色 |
| 按下 | `ListRow`、`Card`、`OptionRow`                                                                                                                                                             | 带 `tone` 的文字：最浅的一级加深，在变深的底色上才看得清                                                                                             |
| 禁用 | `ListRow`、`Card`、`OptionRow`、`Field`，`TextField` 的 `leading`、`trailing`                                                                                                              | 带 `tone` 的文字变淡；带 `disabled` 参数的控件都跟着禁用，变灰、不能点                                                                               |

底色有五种，名字是 `Surface` 的取值：

| 取值      | 是什么                           | 里面的组件                                                       |
| --------- | -------------------------------- | ---------------------------------------------------------------- |
| `page`    | 页面色，最外面默认是它           | 输入框这些是白色带影子                                           |
| `surface` | 白色的面板                       | 输入框、搜索框、选择框、筛选标签、列表分组换成凹陷底色，没有影子 |
| `sunken`  | 凹陷的底色，例如白色上的列表分组 | 和 `page` 一样                                                   |
| `image`   | 封面图、地图这类还要看的图       | 图标按钮垫白色的底（`elevated`）                                 |
| `media`   | 相机、全屏看图这类整屏的画面     | 图标按钮垫半透明的深色（`media`），顶部栏的文字标题垫深色        |

- 从 `environment` 引用：`Environment` 给出，`useSurface`、`usePressed`、`useDisabled` 读。应用自己写的容器也能给出环境，自己写的内容也能读到。
- 禁用往下传到底：禁用的行、卡片、表单项、输入框里，按钮、图标按钮、链接、开关、步进器、滑块、分段控件、标签页、筛选标签、单选复选、输入框这些，还有嵌在里面的行和卡片，不用再一个个传 `disabled`。组件里写成 `const disabled = useDisabled(自己的参数)`，自己传了或者外面禁用了都算；新加的带 `disabled` 参数的控件也这样写。
- 只是标注的内容不跟着变淡：头像、图片、标签、角标、描述列表。要它们也变淡，由应用读 `useDisabled` 自己处理，例如给图片加一层半透明。
- 图片和画面（`image`、`media`）上没有底色，能直接放的只有自己垫底的：图标按钮、实心按钮、搜索框、分段控件、筛选标签，和画面上顶部栏的文字标题。标签页、应用拼的标题这类字直接压在上面的不放；非放不可，由应用自己垫一层底。
- 文字跟着环境变用 `Text` 的 `tone`（`primary`、`secondary`、`tertiary`），不写颜色的类名：禁用时变淡，按下时 `tertiary` 加深一级。不在行和卡片里的文字照旧写类名。颜色要用在图标上时用 `useToneColor`。
- `sunken`、`plain`、`variant` 这类参数留着，用来强行指定，传了就不看环境。`TopBar`、`BottomBar` 的 `surface` 也是：不传就沿用外面的，页面是白色时传 `surface="surface"`。
- 页面把“滚过没有”“下面还有没有内容”告诉两条栏，也是这样往下传的：`Page` 的 `header`、`footer` 里放的 `TopBar`、`BottomBar` 不用传 `scrolled`、`covering`。
- 上表里列的都已经接上。以后新加的容器，底色和页面不一样的要给出底色；新加的控件，在白色上看不清的要读底色，不加手动的开关。

其余几条：

- **间距归容器**：组件最外层不带外边距，插槽里几样东西的间隔由容器给。
- **大小归内容**：插槽里的东西自己定宽高，容器只给最小高度和对齐方式，不把内容包进固定大小的框。
- **点按不打架**：容器里放了能点的控件时，各占各的点按区域，都补到 48，互不重叠。
- **都能按部位改样式**：容器都有 `classNames`，部位的名字见[从外面定制](#从外面定制)。

## 注释

基础库和组件库给很多项目共用，用的人不该靠名字去猜。下面几条管 `packages/base-native`、`packages/mobile-soft`、`packages/mobile-dense` 的 `src/`，`pnpm check` 会查有没有写（`packages/registry-builder/src/comments.ts`），写得对不对靠自己看。

- **每个字段都写**：类型里的每一项上面各写一条 `/** */`，`disabled`、`children`、`testID` 这类也写，写在参数后面的类型也算。说清是什么、默认是什么、什么时候调用、有什么限制，不只把名字翻译一遍。两个字段不合在一条里写。
- **每个取值都写，写在最外面那条注释里**：列出几个值的类型，在类型的注释里一个值一行，说清长相、尺寸和什么时候用，默认的那个写上“默认”。不写在每个值上面：写代码时的提示只显示最外面那条，写在值上面的要点进源码才看得到。
- **用到这种类型的字段不重复列取值**，只写一句管什么、默认是什么，取值去看类型的注释。几个值直接写在字段上、没有单独起名字的，列在字段的注释里。

```ts
/**
 * 按钮的高度，留白、字号和图标跟着变
 *
 * - `lg`：高 48，左右留白 20，默认
 * - `sm`：高 32，左右留白 12，字和图标小一号，用在一行里面
 */
export type ButtonSize = "lg" | "sm";

export type ButtonProps = {
  /** 按钮的高度，留白、字号和图标跟着变。默认 lg */
  size?: ButtonSize;
};
```

- **整个文件的说明**用多行注释写在最上面，和 `import` 隔一行。写这个文件管什么、为什么这样做、有什么限制，可以分几段；不数有几个函数，也不逐个列出来，不然改一次代码就要跟着改一次。文件里只有一个组件、组件自己的注释已经说清楚的，不用再写。
- 文件的说明用 `/* */`，不用 `/** */`：没有 `import` 的文件里，`/** */` 会被编辑器当成下面第一个类型的注释。

```ts
/*
 * 震动：哪些时机震、两个系统上各怎么震。应用有自己的震动封装时，在这里登记。
 *
 * 单独做成一个入口：只有引用了它的应用才需要装 expo-haptics。
 */

import { Platform } from "react-native";
```

- 函数里面临时用的类型、`Pick` 和 `Omit` 里列的属性名不用写。

## 样式和排版

- 类名和变量名的前缀是组件库的风格名，第一套是 `soft-`，例如 `bg-soft-bg-page`、`--soft-palette-brand-600`，组件库和展示应用都这样写。漏成 `ui-` 的类名不会生成样式，`pnpm check` 会报。
- 不能写类名的地方（SVG、占位文字）用 `useColor("brand-text")` 取色。
- `Svg` 的宽高写整数：它会去掉小数，带 `viewBox` 时里面的图会跟着缩小。算出来有小数就用 `Math.ceil` 往上取整。
- 字号固定，不跟随系统的字号设置：文字和输入框都从 `text.tsx` 引入，基础库在那里统一关掉缩放。
- 左右边距不写死 16，用 `use-sides.ts` 的 `useSides(16)`：600 宽以上时内容最宽 560 并居中，左右有安全区时也让开。滚动的页面写在 `contentContainerStyle` 里，两边的空处才滚得动。宽度用 `useSafeAreaFrame()` 取，不用 `useWindowDimensions()`，放进并排的一栏时才对；盖住整个屏幕的弹层相反。
- 会按内容定宽的组件（例如带 `self-start` 的按钮）里面不写竖着的 `grow`：放在滚动页面里会把高度撑得很高。要居中就在外层写 `justify-center`。

## 从外面定制

包里的文件应用改不了，组件留的口子是变量、插槽和类名。高度和字重的变量怎么覆盖见[换肤](../theming.md#移动端的高度和字体)。

- 控件高度写 `min-h-soft-control-xs…xl`、`min-h-soft-field`、`min-h-soft-row`、`min-h-soft-row-lg`，不写 `min-h-12`；字重写 `font-soft-regular`、`-medium`、`-semibold`、`-bold`，不写 `font-semibold`。图标大小、文字行高这类不用变量。点按区域不用自己算，`usePressable` 按画出来的实际高度补到 48。
- 文字和输入框从 `text.tsx` 引入：项目覆盖过 `regular` 那两个变量时，没写任何 `font-` 类名的补上 `font-soft-regular`，嵌在另一段文字里的不补，继承外层的；没覆盖时什么都不补。应用有自己的 `Text`、`TextInput` 时，启动时用基础库 `text` 的 `setTextComponents` 登记一次，几套组件库都用它们。
- `field` 低于 58 不起作用：框里两行内容高 42，加上下各 8 的留白。
- `className` 是组件最外层，用来排布，例如 `flex-1`。盖住整个屏幕的 `Dialog`、`BottomSheet` 没有。外壳 `Sheet`、`Popup` 的 `className` 指面板本身。
- 局部样式用 `classNames` 指到部位，值只收字符串。内部拼类名用 `cx`（只拼接）；接外面传来的 `className`、`classNames` 用 `mergeClasses`，冲突时后传入的生效。

| 组件              | 能指定的部位                                           |
| ----------------- | ------------------------------------------------------ |
| `Button`          | `box`、`shape`、`background`、`label`                  |
| `TextField`       | `box`、`shape`、`background`、`label`、`input`、`note` |
| `ListGroup`       | `box`、`shape`、`background`、`title`、`footer`        |
| `ListRow`         | `box`、`content`                                       |
| `ListItem`        | `box`、`content`、`title`、`description`、`value`      |
| `Dialog`          | `panel`、`title`、`message`、`content`、`actions`      |
| `BottomSheet`     | `panel`、`header`、`title`、`content`、`actions`       |
| `Card`            | `content`、`footer`、`shape`、`background`             |
| `OptionRow`       | `box`、`label`                                         |
| `DescriptionItem` | `box`、`label`、`value`                                |
| `Carousel`        | `page`                                                 |
| `FilterDropdown`  | `content`、`footer`                                    |
| `TopBar`          | `box`、`title`                                         |
| `BottomBar`       | `box`                                                  |

- `box` 是看得见的那一块：最小高、留白、间隔。`shape` 只写圆角，分几层画的会一起变。`background` 是底色、影子和固定的描边。`content` 是放内容的那一块的留白和间隔；`Dialog` 的是面板四周的留白和按钮上面的间隔，`ListRow`、`ListItem` 的是中间那块。
- 状态的颜色（禁用、出错、按下）会被 `background`、`label` 里写的颜色盖住，要保留就别写颜色。只有 `TextField` 例外：`background` 里写了描边，出错时仍换成出错的描边。`background` 里的影子一直写着，不要随状态拿掉，原因见下面的“动效和底色”。
- `TextField` 的 `label` 缩小前后用同一组类名，不要改字号。
- `panel` 的宽度：`Dialog` 默认最宽 311（第二套 320），可以改宽改窄；`BottomSheet` 只能用 `max-w-*` 改窄，最宽 560。第一套的 `BottomSheet` 关掉 `padded` 时，写了 `content` 会多包一层。
- 加载图标、拖动条、关闭按钮、分割线没有口子。要改这些，在应用里用零件拼自己的组件。

零件按包名引用，和组件一样算对外接口：`text`、`icons`、`press-layer`、`fade-layer`、`lib`（`cx`、`mergeClasses`、`useColor`）；弹层外壳是 `sheet`（`Sheet`、`SheetHeader`，从底部滑入、能拖着关闭）、`snap-sheet`（`SnapSheet`，不加遮罩、能停在三档的面板，后面是地图这类要一直能操作的画面时用）和 `popup`（`Popup`，屏幕中间弹出的面板）；自己拼表单项用 `field`（`Field`、`FieldNote`、`FieldSurface`、`FieldOutline`），压暗并挖出一个框用 `cutout`，不从边缘滑入的出现方式用 `pop-in`。

### 几套组件库的参数

每套是独立的一个系统，同名组件的参数不要求一样，`pnpm check` 也不比：一套改参数不用等另一套。下面这些现在两套是一个意思，长相由各套自己定：

- `selected`（第二套的 `ListRow`）：整行铺选中的底色。第一套不铺，`ListRow` 没有这个参数，`ListItem` 把右侧换成对勾。
- `handle`（`SheetHeader`）：第二套没有拖动条，收下也不画。
- `onClosed`（`BottomSheet`、`Dialog`、`Sheet`、`Popup`）：和基础库 `Overlay` 的同名参数一个意思，见[行为规格](behavior.md#浮层)。
- `icon`、`leading`（`TextField`）：都传时图标在前、内容在后。`hideLabel` 不显示标签；第二套的“必填”写在标签旁边，跟着一起不显示。
- 从外面让文本框开始输入的 `FieldRef`：从 `text-field` 引用。

## 动效和底色

- 动效：按下和选中只换颜色，写类名 `transition-colors duration-100`，按下时叠一层的用 `press-layer.tsx`，时有时无的底色用 `fade-layer.tsx`；其他的用 `motion.ts` 里的 `move`、`usePresence` 和时长、缓动，不另写数值；怎么计时在基础库的 `createMotion` 里，`motion.ts` 只传这一套的数值。`withTiming` 会自动跟随“减弱动态效果”，循环的动画要自己停。
- `Animated.View` 不认类名：动画写在它的 `style` 里，样式写在它里面的 `View` 上。
- 不用 `transition-colors` 在“没有底色”和“有底色”之间过渡，`bg-transparent` 和 `/0` 也不行：iOS 会从透明的黑色开始，中间闪一下灰色。描边也一样，会先闪一下黑色，所以描边一直写着，不要时换成和底色相同的颜色。
- Android 上，会从没有底色变成有底色的圆角 `View` 要加 `collapsable={false}`，不然变过去时圆角会丢；底色放在 `fade-layer.tsx` 里的不用加。不要用 `text-transparent`，它在那里等于没设颜色，会显示成黑色。
- 影子会变没的地方要写 `shadow-none`：直接去掉影子的类名会让里面的内容重新挂载，过渡会断，输入框会失去焦点。

## 导航、浮层和输入

- 底部标签栏换页的过渡用 `tab-bar.tsx` 里的 `TabPages`，它只管几页之间怎么换，页面由项目自己画。用导航库管页面的项目不用它，在导航库里按[设计](../../design/mobile/README.md)里动效表的数值配。
- 点底部标签栏先判断能不能换，再换：要先登录这类条件写在 `onValueChange` 里，不满足就不改 `value`，选中的底色和页面都不会动。用导航库的，在 `tabPress` 里判断并拦下，不要等页面打开了再退回去。
- 盖住整个屏幕的（弹层、对话框、抽屉、菜单）都放进 `overlay.tsx`，不直接用 `Modal`：iOS 上一个还没收完时另一个弹不出来，由它排队。要叠在开着的弹层上面，就写在那个弹层里面，整页加载也一样；要换成另一个，先关掉前一个。写在外面又不关前一个的，iOS 上要等前一个收完才出现，Android 上会直接叠上去，不要靠这个；换页前最好也先关掉，或者让它自己收起来：`TabPages` 已经会收，导航库管的标签页用基础库的 `OverlayScope` 包住，写法见[接入说明](install.md)。都没有做的话，Android 上旧页面的弹层会跟着看不见，返回时又出现，iOS 上它仍盖在新页面上；同一个弹层里面并排写的两个不排队，不要同时打开。震动用基础库 `haptics` 的 `haptic`，只有那里列出的几种时机。
- 能传 `autoFocus` 的输入组件，先用基础库 `keyboard` 的 `useAutoFocus` 接住，再传给 `TextInput`：Android 的浮层刚出现时弹不出键盘，要等一下。

## 不做读屏

移动端不支持 iOS 的旁白和 Android 的 TalkBack：组件不写 `accessibility` 开头的属性，也不为它留参数和文字。以后有项目要用再重新考虑，之前的做法在提交记录里。

能点的条目给 `usePressable` 传 `row`，横着划过才不会误点；`ListRow` 和 `Card` 已经接好。

## 日期

- 日期用基础库的 `date` 计算：按手机时区的年、月、日来，不加减毫秒，有夏令时的地方一天不一定是 24 小时。
