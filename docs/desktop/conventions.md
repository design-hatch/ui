# 桌面端：约定

先看[共用约定](../conventions.md)，这里只写桌面端另外要注意的。写法和[管理后台](../admin/conventions.md)最像，动效和键盘操作的规则见 `design/desktop/README.md`。

## 平台和窗口

- 现在是哪个平台、弹层挂在哪里、窗口多宽，都从 `platform.tsx` 取，除了 `WindowFrame`，组件不收 `platform` 参数。顺序、文字、键名不同的用 `usePlatform()`，只差几个类名的写 `in-data-[platform=windows]:`。
- 每个 `Portal` 都写 `container={usePopupContainer()}`，弹层才盖在这个窗口里。遮罩和居中也相对窗口框，写 `absolute inset-0`，不写 `fixed`、`100vh`。
- 宽度看窗口，不看屏幕：只差样式的写 `@max-[750px]/window:`，要换一套内容的用 `useWindowWidth()`。
- 窗口没有焦点时换颜色写 `in-data-window-inactive:`，不用脚本。切到别的应用时，菜单、选择框、组合框自己收起，用 `useCloseOnBlur`；日期、颜色和浮层留着。点到外面才收起的用 `useCloseOnPressOutside`，点在菜单、浮层和轻提示上不算外面。
- 能拖动窗口的地方用 `platform.tsx` 的 `useDragRegion()` 加 `dragArea`，里面能点的都写 `noDrag`，不然收不到点击。
- 几个按钮的先后跟着平台走，用 `action-row.tsx` 的 `ActionRow`：macOS 主要按钮在最右，Windows 在最左。

## 样子

- 选中分两种：现在在哪里（侧边栏、文件树）用 `lib.ts` 的 `currentSelected`，实心品牌色；选中了哪些（表格行、文件）用 `parts/selected.ts` 的 `contentSelected`，浅底色。
- 组件里的样式和外面传的 `className`、`classNames` 用 `mergeClasses` 接，外面写的生效。它也会去掉组件自己写重了的：同一处先写 `pr-2` 又写 `px-3`，只剩后一个，要把更具体的写在后面。
- 图标按钮排成一排、放不下要收进“更多”的，用 `parts/tools.tsx`，只收数组：每一个在外面是按钮，收进去是菜单项，要排在一起才算得出收几个。
- Windows 的标题栏收到哪一级，算法在 `parts/title-bar-fit.ts`，量宽度在 `parts/title-bar-room.ts`。结果只由各处不收时的宽算出来，和现在收在哪一级无关，不然会来回跳。里面能收的部件用 `useFolded()` 报上来按哪一块量，收起以后也要留一份量得到原来宽度的。
- 放在哪种底上由容器的 `ground-ui-*` 说，见[放在哪种底上](../conventions.md#放在哪种底上)。桌面端在 `theme.css` 里多加了几个变量：键帽读 `--ui-kbd-*`，线读 `--ui-divider`。次要按钮和 `subtle` 的图标按钮读 `--ui-soft-*`，所以没有“白底”这种变体；卡片封面上的操作由 `Card` 写 `ground-ui-image`。分段按钮的 `elevated` 高度、圆角都不同，是另一种样子，不跟着底色换。
- 选中的内容、输入框里面也是一种底：`ground-ui-picked` 是选中的浅品牌色，`ground-ui-idle` 是窗口没有焦点时换成的灰底，两个都由 `contentSelected` 带上；输入框里面是 `ground-ui-field`、正在改时 `ground-ui-field-white`、禁用时 `ground-ui-field-gray`，由 `field-box.ts` 换。要跟着换色的部件只读变量，不判断自己在不在选中的行里。加一种底时每个变量都要写到，不然会留下外面那层的值。
- 标题栏上的字和图标，窗口失去焦点时自己变浅，写 `lib.ts` 的 `titleBarDim`：标题栏那一条写了 `data-title-bar`。
- 禁用往里传用 `<fieldset disabled>`，里面的写 `in-[fieldset:disabled]:`，现成的有 `lib.ts` 的 `lockedText`、`lockedFill`。容器自己有 `disabled` 参数、里面又能放按钮的（文本框的前后、多行文本框的上下），把插槽包进 `<fieldset role="presentation" disabled>`。
- 细线用 `border`、`outline` 画，不用高 1 的色块，也不用 `ring-1`：Windows 缩放到 125%、150% 时会发虚。
- Windows 的高对比度会去掉所有影子，底色也都变成一样的。靠影子或底色才看得出边界、看得出选中的，补一条 `forced-colors:border` 或 `forced-colors:outline`；同一处写了 `outline-none` 的，再补 `forced-colors:outline-solid`，不然画不出来。
- 图标的颜色写 `text-ui-*` 的字色，禁用的写 `text-ui-text-disabled`，高对比度下由主题换成系统的颜色。浏览器只换文字，不换图标，写死的颜色、拿描边色当图标的颜色都不会跟着换。
- 自己写 `<input>` 时写上 `type="text"`，不然 Windows 高对比度下禁用的字不会变灰。

## 弹层

- 样子用 `floating.ts`，动效用 `transitions.ts`，不另写时长和缓动。
- 菜单、浮层写上 `floatingMark`，开着时标题栏不抢点击；对话框写上 `modalMark`，开着时底下的快捷键不触发。命令面板两个都写。

## 快捷键和焦点

- 快捷键都走 `use-shortcut.ts`，怎么比对在 `parts/shortcut-keys.ts`，写成 `mod+shift+k`，两个系统不同的写成 `{ mac: "enter", windows: "f2" }`，不自己比 `event.key`：换了输入法、键盘布局就不对了。
- 回车、Esc 这类按键，先用 `isComposing` 让开拼音输入。
- 按钮点完会消失的，用 `@ui/base-web/focus-return` 写明焦点去哪里。

## 选中和拖动

- 要选中、用键盘走、能拖动的一批东西用 `use-collection.ts`，不各写一套。
- 改名用 `rename-field.tsx`，从系统里拖文件进来、粘贴文件用 `use-files-drop.ts`，用鼠标拖一条边、一个滑块用 `use-pointer-drag.ts`。三个都在 `common/` 里，项目也能用。
