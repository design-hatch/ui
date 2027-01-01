# 共用约定

各端都要遵守。只和一个端有关的见[移动端](mobile/conventions.md)、[管理后台](admin/conventions.md)、[网站](web/conventions.md)、[桌面端](desktop/conventions.md)的约定。

## 命名和样式

- 组件、变体和状态的英文名与设计稿一致。
- 颜色、圆角、字号、影子只用主题里的类名，不写死数值。只有第三方标志和支付方式标志例外，颜色照官方文件写死，在 `registry.ts`（移动端是 `catalog.ts`）里标上 `officialColors`。类名都带前缀：管理后台、网站、桌面端是 `ui-`，移动端是组件库的风格名，第一套是 `soft-`。例如 `color-brand-solid` 对应 `bg-ui-brand-solid`（移动端是 `bg-soft-brand-solid`）、`radius-xl` 对应 `rounded-ui-xl`，这样装进已有项目时不会和它的主题重名，移动端的两套组件库也能装进同一个应用。间距和字重直接用 Tailwind 自带的，数值相同；移动端的字重和控件高度用变量，见[从外面定制](mobile/conventions.md#从外面定制)。
- 用品牌色画的细线、小圆点，上面没有文字时用 `border-selected`，例如 `bg-ui-border-selected`，不用 `brand-solid`：它在深色下、换成亮的品牌色以后都太淡。
- 高度写成最小高度，文字换行时跟着长高。
- 传进组件的 `className` 只用来排布，例如 `flex-1`。移动端要改局部样子时用 `classNames` 指到部位，见[从外面定制](mobile/conventions.md#从外面定制)。

## 参数的类型和注释

- 给页面直接用的组件，自己的参数有三个以上时，类型写在组件上方并导出，叫 `<组件名>Props`，例如 `ListGroupProps`。只有一两个参数、一行就写完的，以及 `parts/`、`common/` 里只在内部用的，可以直接写在函数里。
- 类型用 `type`，不用 `interface`：不少组件的参数是几种里选一种，`interface` 写不出来。
- 注释只写看名字和类型看不出来的：什么时候用、有什么限制、要和什么配套、是不是只给读屏念。`title`、`disabled`、`children` 这类一看就懂的不写，不为了凑齐每个都写一句。移动端的基础库和组件库要求更严，每个字段都写，见[移动端的注释](mobile/conventions.md#注释)。
- 注释用 `/** */` 写在字段上面，这样编辑器里能看到。

## 文件和依赖

- 组件源码里的文件不以注释开头，整个文件的说明写在第一条语句后面：装源码安装时会去掉第一条语句前面的注释。移动端的包不经过这一步，说明写在最上面，见[移动端的注释](mobile/conventions.md#注释)。
- 组件能用的依赖要先登记。装源码的端登记在 `registry/<端>/registry.ts`：`dependencies` 会跟着组件装进项目，`peers` 由项目自己装。移动端组件库写在 `package.json` 的 `peerDependencies` 里，由应用安装。
- 脚本和配置都用 TypeScript，由 Node 直接运行，不加 JS 文件，`pnpm check` 会拦住。Node 只是把类型去掉，所以不用 `enum` 这类要编译的写法。`postcss.config.json` 是例外：Expo 不认 TS 写的 PostCSS 配置，内容又只是数据，所以写成 JSON。

## 展示应用里的页面

组件示例用来看一个组件的各种样子，页面用来看它们拼在一起对不对，两边都留着。

- 名字和画板一致，写成 `<布局>_<状态>`，例如 `详情_图文详情 · 已报名`。`src/layouts/names.ts` 列出全部的名字，`src/layouts/screens/` 每类布局一个文件，做好一屏就在那里加一行，目录里才能点开。
- 页面不引用路由，换页和数据都由外面传进来，包括“今天”和表单里填好的内容。数据的类型写在页面文件里。以后要给项目用，不用拆。
- 拼页面时发现组件不够用，先看设计怎么写，再改组件，不在页面里另做一套。
