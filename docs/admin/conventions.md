# 管理后台：约定

先看[共用约定](../conventions.md)，这里只写管理后台另外要注意的。

## 行为和动效

- 焦点、键盘和浮层的行为用 Base UI，不自己写。动效和键盘操作的规则见 `design/admin/README.md`。
- 浮层出现和离开的动效用 `transitions.ts` 里的几种，不另写时长和缓动。移动和放大写在 `motion-safe:` 里，打开“减弱动态效果”时只剩淡入淡出。
- 悬停和按下用 `lib.ts` 的 `layer`、`layerHover` 叠一层；键盘焦点用 `focusOuter`、`focusInner`，底是品牌色实底的菜单项用 `focusOnBrand`。
- Windows 的高对比度会去掉所有影子（`inset-ring` 也算），底色也都变成一样的。靠影子或底色才看得出边界、选中和停在哪一项的，补一条 `forced-colors:border` 或 `forced-colors:outline`；能聚焦的写成 `forced-colors:not-focus-visible:outline`，不盖住焦点框；同一处写了 `outline-none` 的，再补 `forced-colors:outline-solid`，不然画不出来。
- 用底色画的线和点，高对比度下写 `forced-colors:bg-[CanvasText]`，选中的写 `forced-colors:bg-[Highlight]`；图表里用 `fill-` 画的字写 `forced-colors:fill-[CanvasText]`；禁用的框、线和圆点写 `GrayText`，文字的 `text-ui-text-disabled` 自己会换；颜色本身就是内容的（图例、色块）写 `forced-colors:forced-color-adjust-none`；只靠红色才知道是哪一个不对的（标签、代码里的一行），画一条波浪线。

## 放在哪种底上

做法见[共用约定](../conventions.md#放在哪种底上)，管理后台另外这几条：

- 内容区的白色面板是应用的外框画的，由应用写 `ground-ui-surface`；侧边菜单、顶部栏写了 `ground-ui-page`，浮层都写了 `ground-ui-raised`。
- 表格行、通栏的条、侧边菜单的尺寸是这里独有的变量，在 `theme.css`。
- 描边的标签、步骤条的圆圈、月历的一格、图表上描一圈的点，读 `--ui-ground`，和所在的底一样；选中的列表行，勾选、正在看、出错的表格行，自己把 `--ui-ground` 换成那一行的颜色。输入框、描边按钮在哪种底上都是白底加描边，不跟着变；它们自己写了 `ground-ui-surface`，只读的输入框写 `ground-ui-sunken`，里面的标签和徽标才会按它们的底来。
- 放在表格 `ActionsCell` 里的文字按钮自己去掉左右留白；放在输入框里的标签，叉不占 Tab。都是容器说的，不用给里面的传。

## 禁用往里传

- 禁用的卡片 `Card`、列表行 `ListRow`、选项卡片 `OptionCard` 展开的那一块、表单项 `Field`、文本框的 `leading` 和 `trailing`，里面的按钮、链接、开关、标签页、输入框这些都跟着禁用，嵌在里面的行和卡片也是，不用一个个传 `disabled`。
- 只是标注的不跟着变淡：头像、徽标、标签、进度条。标签上能点的叉会去掉。
- 组件里写成 `const disabled = useDisabled(自己的参数)`，在 `parts/disabled.ts`；新加的带 `disabled` 参数的控件也这样写。要往里传的，用 `<Disabled value={算好的 disabled}>` 包住里面。
- 表格停用的一行不往里传：整行变淡，操作列里的“启用”这些还要能点。

## 链接和能点的整块

- 会跳转的地方用 `nav-link.tsx` 的 `NavLink`，不写 `<a>`，也不引用路由库。应用在最外层用一次 `LinkProvider` 换成路由库的链接，不逐个组件传。
- 卡片、列表行这类整块能点的，用 `action-target.tsx` 的 `ActionTarget` 加 `stretched`，不在按钮或链接里再套按钮。读屏念的名称取标题，没有标题时取内容。
- 整行能点的，悬停底色画在点的那一处，不画在整行上：按里面的按钮时，整行不会跟着变成按下的样子，例子见 `list-item.tsx`。
- 列表行前后放的按钮、链接、开关自己会浮在能点的那一层上面，不用写 `z-1`；卡片的 `title`、`actions` 以外的内容还是要写 `relative z-1`。

## 焦点和快捷键

- 按钮点完会消失或换位置时，要写明焦点去哪里，不然键盘用户会回到页面开头。例子见 `side-menu.tsx`、`confirm-dialog.tsx` 的 `focusAfterConfirm`、`dialog.tsx` 和 `drawer.tsx` 的 `focusAfterClose`。
- 整块会消失的，用 `@ui/base-web/focus-return` 的 `useFocusReturn` 把焦点放回去，横幅、浮动面板自己带着；一列里删掉一项、点完就没有的按钮，用 `useItemFocus`、`useFocusKeep` 写明去哪里。
- 能滚动的区域键盘也停得到。里面的东西有底色时会盖住它的焦点框，在最上面另画一圈，写法见 `parts/table-scroller.tsx`。
- 只在悬停时出现的操作，键盘停到那里时也要出现；触屏没有悬停，要一直露着。
- 全局快捷键用 `use-shortcut.ts`。回车保存、Esc 取消这类按键，先用 `lib.ts` 的 `isComposing` 让开拼音输入。

## 对话框和抽屉

- 两个共用 `parts/dialog-shell.tsx`：表单、正在提交时锁住、打开时焦点放在哪里。改这些只改一处。
- `onSubmit` 做完对话框自己关，页面不用再关一次；没填对、没成功返回 `false` 留着，规则见[共用约定](../conventions.md)。等 Promise 的时候，提交按钮自己转圈，取消、关闭和 Esc 都锁住。提交时还要锁住输入框的，页面自己记着，用 `busy` 传进来。
- 提交成功也走 `onOpenChange(false)`。填了一半要先问一声的，得分得清是提交成功还是中途关掉，写法见展示应用的 `leave-dialog.tsx`。

## 表单和读屏

- 复选、单选和选项卡片都用 `choice-item.tsx` 的 `ChoiceItem` 隔开，读屏才会念每一项自己的文字；几个复选放进一个表单项时，外面再套一层 `role="group"`。
- 富文本、代码编辑、颜色框这类不是输入框的控件，用 `field-proxy.tsx` 接到表单项，读屏才会念标题、说明和错误。
- 能滚动的区域写上 `relative`，不然里面只给读屏念的文字会把整个页面撑高。

## 上传和图表

- 选文件都用 `DropZone`：虚线框用默认的样子，按钮、头像、图片格子这类自己排的用 `variant="plain"`，点得到的那一处放 `DropZoneInput`，写法见展示应用的 `components/file-upload.tsx`。没收下的原因在 `problem` 里，由放在里面的内容显示；真的报错了（`error`，或者表单项出错）才描红边。
- 几种图表都用 `common/chart-frame.tsx` 的外框、`parts/chart-parts.tsx` 的配色和给读屏的表格，不各写一套。
