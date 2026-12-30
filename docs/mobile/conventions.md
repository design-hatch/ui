# 移动端：约定

先看[共用约定](../conventions.md)，这里只写移动端另外要注意的。不随风格变的行为写在[行为规格](behavior.md)，由基础库 `@ui/base-native` 实现；组件里要用时从基础库引用，不在组件库里另写一份。

## 样式和排版

- 类名和变量名的前缀是组件库的风格名，第一套是 `soft-`，例如 `bg-soft-bg-page`、`--soft-palette-brand-600`，组件库和展示应用都这样写。漏成 `ui-` 的类名不会生成样式，`pnpm check` 会报。
- 不能写类名的地方（SVG、占位文字）用 `useColor("brand-text")` 取色。
- `Svg` 的宽高写整数：它会去掉小数，带 `viewBox` 时里面的图会跟着缩小。算出来有小数就用 `Math.ceil` 往上取整。
- 字号固定，不跟随系统的字号设置：文字和输入框都从 `text.tsx` 引入，在那里统一关掉缩放。
- 左右边距不写死 16，用 `use-sides.ts` 的 `useSides(16)`：600 宽以上时内容最宽 560 并居中，左右有安全区时也让开。滚动的页面写在 `contentContainerStyle` 里，两边的空处才滚得动。宽度用 `useSafeAreaFrame()` 取，不用 `useWindowDimensions()`，放进并排的一栏时才对；盖住整个屏幕的弹层相反。
- 会按内容定宽的组件（例如带 `self-start` 的按钮）里面不写竖着的 `grow`：放在滚动页面里会把高度撑得很高。要居中就在外层写 `justify-center`。

## 动效和底色

- 动效：按下和选中只换颜色，写类名 `transition-colors duration-100`，按下时叠一层的用 `press-layer.tsx`，时有时无的底色用 `fade-layer.tsx`；其他的用 `motion.ts` 里的 `move`、`usePresence` 和时长、缓动，不另写数值；怎么计时在基础库的 `createMotion` 里，`motion.ts` 只传这一套的数值。`withTiming` 会自动跟随“减弱动态效果”，循环的动画要自己停。
- `Animated.View` 不认类名：动画写在它的 `style` 里，样式写在它里面的 `View` 上。
- 不用 `transition-colors` 在“没有底色”和“有底色”之间过渡，`bg-transparent` 和 `/0` 也不行：iOS 会从透明的黑色开始，中间闪一下灰色。描边也一样，会先闪一下黑色，所以描边一直写着，不要时换成和底色相同的颜色。
- Android 上，会从没有底色变成有底色的圆角 `View` 要加 `collapsable={false}`，不然变过去时圆角会丢；底色放在 `fade-layer.tsx` 里的不用加。不要用 `text-transparent`，它在那里等于没设颜色，会显示成黑色。
- 影子会变没的地方要写 `shadow-none`：直接去掉影子的类名会让里面的内容重新挂载，过渡会断，输入框会失去焦点。

## 导航、浮层和输入

- 底部标签栏换页的过渡用 `tab-bar.tsx` 里的 `TabPages`，它只管几页之间怎么换，页面由项目自己画。用导航库管页面的项目不用它，在导航库里按[设计](../../design/mobile/README.md)里动效表的数值配。
- 点底部标签栏先判断能不能换，再换：要先登录这类条件写在 `onValueChange` 里，不满足就不改 `value`，选中的底色和页面都不会动。用导航库的，在 `tabPress` 里判断并拦下，不要等页面打开了再退回去。
- 盖住整个屏幕的（弹层、对话框、抽屉、菜单）都放进 `overlay.tsx`，不直接用 `Modal`：iOS 上一个还没收完时另一个弹不出来，由它排队。要叠在开着的弹层上面，就写在那个弹层里面。震动只用 `haptics.ts` 里列出的几种时机。
- 能传 `autoFocus` 的输入组件，先用基础库 `keyboard` 的 `useAutoFocus` 接住，再传给 `TextInput`：Android 的浮层刚出现时弹不出键盘，要等一下。

## 读屏

- 读屏的状态用基础库 `spoken` 的 `spokenState`：iOS 上 React Native 会把“忙碌”“展开”和复选、单选念成英文。
- 列表条目用基础库 `row-actions` 的 `useRowActions` 接住左滑、长按的操作，读屏才用得到；用 `ListRow` 拼的行已经接好。

## 日期

- 日期用 `date.ts` 计算：按手机时区的年、月、日来，不加减毫秒，有夏令时的地方一天不一定是 24 小时。
