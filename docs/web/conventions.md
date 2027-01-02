# 网站：约定

先看[共用约定](../conventions.md)，这里只写网站另外要注意的。

## 服务端渲染

- 页面多半由 Next.js 这类框架在服务端渲染，组件都要能在没有浏览器的环境里渲染，`apps/showcase-web/test/` 会查。用到状态、context 或 Base UI 的部件时，第一行写 `"use client"`；没用到的不写，服务端才能直接用。
- 图标和图片都传写好的，例如 `icon={<Play />}`、`image={<img … />}`，不传组件 `icon={Play}`：服务端的页面传不了函数。图标的大小由组件定，组件库里放进 `icon-slot.tsx` 的 `IconSlot`，应用里写 `*:size-6` 这样的类名；图片这样传，项目才能换成自己的图片组件。
- 倒计时传服务端的时间 `now`，访客电脑的时间不准也没关系。页面有缓存时，`now` 要等页面打开后从接口取。

## 链接

- 会跳转的地方用 `nav-link.tsx` 的 `NavLink`，不写 `<a>`，也不引用路由库。项目在最外层用一次 `LinkProvider` 换成路由库的链接，不逐个组件传。
- 站内的安装包这类文件，链接要写 `download`，不然会被路由库当成页面打开。

## 布局和断点

- 宽度不同时的变化全部用断点写：`ui-tablet:` 是 768 起，`ui-desktop:` 是 1200 起，`max-ui-tablet:` 是手机。不用脚本判断窗口多宽，服务端不知道，页面会先错后对。两种宽度的内容差别大，就两份都写，用断点藏起一份。
- 整个网站左右对齐靠 `lib.ts` 的 `pageWidth`：导航、页脚和每个区块都用它。
- 行高用 `leading-ui-tight`、`snug`、`normal`、`relaxed`，大标题和长段落要写，其余跟着字号走。
- 顶部导航 `SiteHeader`、公告条和页脚通栏放，不要包在限宽的容器里。每一页最前面放 `SkipLink`，正文写 `<main id="main" tabIndex={-1}>`。
- 顶部导航的高度是 `--height-ui-header`（手机 56）和 `--height-ui-header-lg`（平板起 72），页面内容的宽度是 `--width-ui-page`（1200），在 `packages/web/src/theme.css`。要跟着它们走的写变量，不写死数字；断点不能改，有几处脚本里也写着。
- 项目在 `html` 上写 `scroll-padding-top: calc(var(--height-ui-header-lg) + 1.5rem)`，从目录或带 `#` 的网址跳过来时，标题才不会被顶部导航挡住。写法见展示应用的 `global.css`。
- 页面里的白色面板用 `Card`，不手写圆角、底色和影子；留白用 `classNames.content` 改。图标或头像旁边带几行字的用 `ListRow`。
- 内容卡片、团队成员的图片用 `<Image ratio="fill">` 包一层，才有加载中和失败的样子。放图片的格子都写 `relative`，`next/image` 的 `fill` 才不会跑出去。

## 放在哪种底上

容器写 `ground-ui-*`，见[共用约定](../conventions.md#放在哪种底上)。网站另外这些：

- 手机上直接放在页面上、平板起放进白色卡片的，例如登录，写 `ground-ui-page ui-tablet:ground-ui-surface`，里面的输入框和次要按钮会跟着宽度换。
- 照片、视频和品牌色上，主要按钮换成白底，文字按钮、链接和图标按钮换成白字，不用换变体。自己写的字用 `text-(--ui-ground-text)`，次要的用 `text-(--ui-ground-text-secondary)`。
- 转圈、图标按钮的浅底、功能图标的圆底、骨架屏也跟着换。灰的小块和轨道在凹陷底、品牌色上换颜色，写 `bg-(--ui-neutral-bg,自己的颜色)`；图标按钮的浅底读 `--ui-subtle-bg`。永远是白色的一块（二维码）、上面又放得下转圈的，把 `--ui-spinner` 和 `--ui-ground-focus` 写死在那一块上。
- 压在照片、视频上的控件外面写 `dark ground-ui-media`：加上 `dark`，悬停和次要按钮才会取深色主题里的颜色。
- 只有网站用的变量写在 `packages/web/src/theme.css`，分页面色、白色面板、品牌色和照片三类，每种底都要写全。

## 动效和焦点

- 动效用 `transitions.ts` 里的几种，移动和放大写在 `motion-safe:` 里。往下滚时内容不逐块淡入，数字不滚动计数。规则和键盘操作见 `design/web/README.md`。
- 键盘焦点用 `lib.ts` 的 `focusRing`（按钮、链接）、`focusEdge`（卡片、输入框）、`focusInner`（菜单项）；悬停和按下用 `layer`、`layerHover`。
- Windows 的高对比度会去掉所有影子（`inset-ring` 也算），底色也都变成一样的。靠影子或底色才看得出边界、选中和停在哪一项的，补一条 `forced-colors:border` 或 `forced-colors:outline`；能聚焦的写成 `forced-colors:not-focus-visible:outline`，不盖住焦点框；同一处写了 `outline-none` 的，再补 `forced-colors:outline-solid`，不然画不出来。
- 用底色画的线和点，高对比度下写 `forced-colors:bg-[CanvasText]`，选中的写 `forced-colors:bg-[Highlight]`；颜色本身就是内容的（二维码）写 `forced-colors:forced-color-adjust-none`。
- 点了会整块消失的（横幅、公告条、Cookie 提示），用 `@ui/base-web/focus-return` 把键盘焦点放回去，传 `keyboardOnly: true`。

## 表单

- 标题、说明和错误都用 `field.tsx` 的 `Field`，读屏才会一起念。组件库里要自己关联标题的（例如下拉选择）用 `parts/field-frame.tsx`。
- 表单控件的值用 `@ui/base-web/field-value` 管，表单重置后回到最新的默认值。脚本接上之前访客已经填的、勾的要留着。提交时锁住整张表单，给每个控件传 `disabled`：只写 `<fieldset disabled>` 也点不动，但变灰的只有按钮、链接和筛选标签。
- [禁用往里传](../conventions.md#禁用往里传)用 `<fieldset role="presentation" disabled>` 包住插槽：文本框的 `leading`、`trailing`，搜索框的 `trailing`，`Field` 中间的内容。里面的样子写 `lib.ts` 的 `lockedText`、`lockedFill`；加载中的按钮不换样子。
- 链接浏览器不会一起禁用，由 `NavLink` 管：放在禁用的 `<fieldset>` 里时去掉网址，恢复后再放回来。服务端输出的 HTML 里网址还在，脚本接上之前鼠标点不动，键盘停得到。
- 表单控件在开、关 React Compiler 两种情况下都要测：开了以后，值没变时 React 不会重新渲染，表单重置后看到的和交上去的可能不一样。

## 内容和提示

- 收起来的内容留在页面里：菜单里的链接、折叠面板的答案，搜索引擎和浏览器的页内查找都要读得到。
- 能传任意内容的说明用 `<div>` 包，不用 `<p>`，里面才能放列表。
- 轻提示的 `<Toaster />` 只放一个，放在路由和 `LinkProvider` 里面，不然带链接的提示会出错。
- Cookie 提示写在 `SkipLink` 后面、顶部导航前面，读屏和键盘才会先碰到它；访客选了什么由项目记下来。
