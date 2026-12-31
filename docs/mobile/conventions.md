# 移动端：约定

先看[共用约定](../conventions.md)，这里只写移动端另外要注意的。不随风格变的行为写在[行为规格](behavior.md)，由基础库 `@ui/base-native` 实现；组件里要用时从基础库引用，不在组件库里另写一份。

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

| 组件          | 能指定的部位                                           |
| ------------- | ------------------------------------------------------ |
| `Button`      | `box`、`shape`、`background`、`label`                  |
| `TextField`   | `box`、`shape`、`background`、`label`、`input`、`note` |
| `ListGroup`   | `box`、`shape`、`background`、`title`、`footer`        |
| `ListRow`     | `box`、`content`                                       |
| `ListItem`    | `box`、`content`、`title`、`description`、`value`      |
| `Dialog`      | `panel`、`title`、`message`、`content`、`actions`      |
| `BottomSheet` | `panel`、`header`、`title`、`content`、`actions`       |

- `box` 是看得见的那一块：最小高、留白、间隔。`shape` 只写圆角，分几层画的会一起变。`background` 是底色、影子和固定的描边。`content` 是放内容的那一块的留白和间隔；`Dialog` 的是面板四周的留白和按钮上面的间隔，`ListRow`、`ListItem` 的是中间那块。
- 状态的颜色（禁用、出错、按下）会被 `background`、`label` 里写的颜色盖住，要保留就别写颜色。只有 `TextField` 例外：`background` 里写了描边，出错时仍换成出错的描边。`background` 里的影子一直写着，不要随状态拿掉，原因见下面的“动效和底色”。
- `TextField` 的 `label` 缩小前后用同一组类名，不要改字号。
- `panel` 的宽度：`Dialog` 默认最宽 311（第二套 320），可以改宽改窄；`BottomSheet` 只能用 `max-w-*` 改窄，最宽 560。第一套的 `BottomSheet` 关掉 `padded` 时，写了 `content` 会多包一层。
- 加载图标、拖动条、关闭按钮、分割线没有口子。要改这些，在应用里用零件拼自己的组件。

零件按包名引用，和组件一样算对外接口：`text`、`icons`、`press-layer`、`fade-layer`、`lib`（`cx`、`mergeClasses`、`useColor`）；弹层外壳是 `sheet`（`Sheet`、`SheetHeader`，从底部滑入、能拖着关闭）和 `popup`（`Popup`，屏幕中间弹出的面板）。

### 几套组件库的参数

同名组件、同名参数是同一个意思，应用换一套时用法不用改；长相由各套自己定：

- `selected`（`ListRow`、`ListItem`）：读屏念出选中，两套一样。画不画底色是外观：第二套整行铺选中的底色，第一套不铺。
- `handle`（`SheetHeader`）：第二套没有拖动条，收下也不画。
- `onClosed`（`BottomSheet`、`Dialog`、`Sheet`、`Popup`）：和基础库 `Overlay` 的同名参数一个意思，见[行为规格](behavior.md#浮层)。
- `icon`、`leading`（`TextField`）：都传时图标在前、内容在后。`hideLabel` 只藏画面上的，读屏照念；第二套的“必填”写在标签旁边，跟着一起不显示。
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

## 读屏

- 画面上出现一段话要念出来的（出错的原因、横幅），用基础库 `announce` 的 `useAnnounce`，不自己写。
- 读屏的状态用基础库 `spoken` 的 `spokenState`：iOS 上 React Native 会把“忙碌”“展开”和复选、单选念成英文。
- 列表条目用基础库 `row-actions` 的 `useRowActions` 接住左滑、长按的操作，读屏才用得到；能点的条目给 `usePressable` 传 `row`，横着划过才不会误点。用 `ListRow` 拼的行两样都已经接好。

## 日期

- 日期用基础库的 `date` 计算：按手机时区的年、月、日来，不加减毫秒，有夏令时的地方一天不一定是 24 小时。
