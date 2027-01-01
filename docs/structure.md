# 目录

```text
design/                     设计稿：共用变量和各端的组件库、布局，说明见 design/README.md
packages/tokens/            读 design/ 里导出的变量，生成各端主题
packages/registry-builder/  把组件源码生成安装清单、在本机试装，打移动端的包，也做各套组件的检查
packages/mobile-soft/       移动端组件库，React Native + NativeWind，打成包安装
packages/mobile-dense/      移动端第二套组件库，只有几个组件
packages/base-native/       移动端的行为基础库，只放行为，几套组件库共用，打成包安装
registry/admin/             管理后台组件源码，React + Tailwind CSS，行为用 Base UI
registry/web/               网站组件源码，React + Tailwind CSS，能在服务端渲染，行为用 Base UI
registry/desktop/           桌面端组件源码，React + Tailwind CSS，macOS 和 Windows 同一份，行为用 Base UI
r/                          由源码生成的安装清单，要提交，不手改
apps/showcase-mobile-soft/  移动端第一套的展示应用，对照设计稿用
apps/showcase-mobile-dense/ 移动端第二套的展示应用，只有组件示例
apps/showcase-admin/        管理后台的展示应用，在浏览器里看
apps/showcase-web/          网站的展示应用，在浏览器里看
apps/showcase-desktop/      桌面端的展示应用，在浏览器里看
docs/                       文档，怎么分见最后一节
test/                       针对整个仓库的检查，例如不留 JS 文件；也放组件里不依赖界面的逻辑的测试
```

- `packages/tokens` 和 `packages/registry-builder` 结构相同：`src/` 是逻辑，`scripts/` 是命令入口，`test/` 是测试。`packages/tokens` 另有 `dist/`（生成的主题）。
- `packages/base-native` 的 `src/` 按行为分目录，见[基础库的源码](#基础库的源码)；`examples/` 是接口的用法示例，只做类型检查。它的测试放在根目录的 `test/`。移动端几个包共用的打包命令是 `packages/registry-builder/scripts/pack.ts`。
- 类型检查的选项写在根目录：`tsconfig.base.json` 是各处共用的，`tsconfig.node.json` 给由 Node 直接运行的脚本和测试用，各目录自己的 `tsconfig.json` 继承其中一份。展示应用的 `test/` 里另有一份 `tsconfig.json`，只给编辑器用：编辑器只认这个文件名，不会去读 `tsconfig.node.json`。

## 组件放哪里

移动端的组件在 `packages/mobile-soft/src/`，打成包安装；管理后台、网站、桌面端在 `registry/<端>/ui/`，把源码装进项目。两种的目录分法相同：

- 按下面几种目录放，一个组件一个文件，同一套里不能重名：
  - 分类目录放对外的组件，一个目录对应设计稿组件库的一页，例如 `basic/` 是“基础”，`form/` 是“表单”。
  - `common/` 放组件和页面都会用的，例如 `lib.ts`、`icons.tsx`。项目也会直接引用，改名、删掉都算不兼容的改动。移动端要逐个登记在 `catalog.ts` 的 `shared`，没登记的 `pnpm check` 会报。
  - `parts/` 放只给组件内部用的，可以随时改。页面不能引用，`pnpm check` 会查；页面也要用时，先挪到 `common/`。
- 对外的组件按分类目录分组登记，和目录里的文件对不上时 `pnpm check` 会报错；`common/`（移动端除外）和 `parts/` 里的不登记。新增一个组件：文件放进分类目录，登记到同一组，再到展示应用的 `src/demos/` 里同一个分类目录写一个同名的示例。移动端的展示应用一套组件库一个，示例写在那一套自己的应用里。
- 引用时不写分类。这样以后调整分类，装过的项目不用改。

移动端组件库：

- 在 `catalog.ts` 里登记。源码之间用相对路径引用；应用按包名引用，例如 `@ui/mobile-soft/button`，`shared` 里登记的 `common/` 文件也一样，`parts/` 不对外。
- 目录名里的风格名（`mobile-soft` 的 `soft`）是这套的类名和变量前缀。新增一套时，把风格名登记到 `packages/tokens/src/theme.ts` 的 `MOBILE_STYLES`，从它的设计稿导出 `design/mobile/tokens-<风格名>.json`（见[开发](development.md#改了设计变量以后)），`pnpm build` 生成 `dist/native-<风格名>.css`，由它的 `src/theme.css` 引入；再给它建一个展示应用 `apps/showcase-mobile-<风格名>/`，见[移动端的展示应用](mobile/showcase.md#一套一个)。刚建好、还没有组件和主题的库，`catalog.ts` 的 `groups` 留空，不放 `src/theme.css`。
- `package.json` 的 `exports` 由 `catalog.ts` 生成：增删、改名对外的文件后运行 `pnpm gen:exports`，过期了 `pnpm check` 会报。
- 能引用的包写在 `package.json` 的 `peerDependencies` 里，由应用安装。基础库 `@ui/base-native` 也写在这里：整个应用只能有一份，弹层才排同一个队。
- 每套组件库是独立的一个系统：同名组件的参数不要求一样，应用也不会在两套之间来回换。两套都有的行为放在基础库里，那一部分才是一样的。
- `src/theme.css` 引入主题变量，并写明要扫描的位置，应用只引这一个文件。

移动端从下往上分四层，下面的不引用上面的：

| 层       | 放什么                                         | 能引用谁                                            |
| -------- | ---------------------------------------------- | --------------------------------------------------- |
| 基础库   | 行为                                           | React Native、动画和手势库，震动用的 `expo-haptics` |
| 组件库   | 一套风格的控件和容器，不带内容                 | 基础库                                              |
| 功能模块 | 核心放数据和流程，界面按需要做，只认一套组件库 | 核心不引用组件库，界面都能引用                      |
| 应用     | 用组件库拼出来的成品、业务布局、品牌色         | 都可以                                              |

- 本仓库只有前两层，功能模块和应用在项目那边。展示应用算应用：它用组件库拼出来的成品放在自己的目录里，不从组件库导出。
- 形态和排法不变、只改颜色、圆角和字体的，是同一套里的主题，不开新的一套。
- 两套组件库的区别是风格，像 iOS 和 Android 那样各是一个系统。绝大多数项目用第一套就够；有全新的设计才开新的一套，不为了一个项目的偏好开。新的一套只做用得到的组件，不要求和第一套一样多。

### 什么能进组件库

组件库面向各行各业的应用，只放两种东西：

- **控件**：自己就是完整的一样东西，不关心放在哪，例如按钮、开关、输入框、标签、进度条。
- **容器**：只管一块区域的外形、对齐、间距和行为，里面放什么由应用定，例如顶部栏、列表行、卡片、对话框、弹层。

一个组件要过三关才进组件库：

| 看什么 | 能进                                       | 不能进                                                 |
| ------ | ------------------------------------------ | ------------------------------------------------------ |
| 名字   | 说的是形态或行为：列表行、卡片、裁剪框     | 说的是内容：头像上传、评论项、地点卡片                 |
| 参数   | 放东西的位置是插槽，放什么都行             | 规定了放什么：固定的标题加标签加时间，替应用造好的按钮 |
| 变体   | 列的是长相：实心、描边；固定宽度、横向滚动 | 列的是使用场景：聊天、搜索、多选；断网、超时、没有权限 |

- 过不了的由应用用控件和容器拼，放在应用自己的 `components/` 里。几个应用都要同一个成品也不收进来：能收的只有去掉内容以后剩下的、和内容无关的形态或行为。
- 拼不出来说明组件库缺口子，补的是容器的插槽或控件的参数，不是把成品放进来。
- 名字这一关 `pnpm check` 会按词表查，见[移动端的约定](mobile/conventions.md#名字和变体)；参数和变体这两关查不了，靠写的人和[矩阵](mobile/showcase.md#矩阵)。
- 参数怎么写才算灵活、放在一起怎么互相适应，见[移动端的约定](mobile/conventions.md#组件的参数)。`soft` 的组件都照这个标准改过了，改了什么见[组件清单](mobile/components.md#参数都照新标准改过了)；`dense` 还是原来的参数。

基础库和组件库这样分：

- 基础库 `packages/base-native/` 放行为：弹层排队、键盘、手势、输入状态。不出现类名、颜色值和字号，不引用 `nativewind`，也不引用任何组件库。只返回状态和要展开的属性，不替组件库决定结构。
- 组件库 `packages/mobile-<风格名>/` 放一套风格的控件和容器，和这套风格的变量：结构、类名、时长和缓动、宽度上限。引用基础库，组件库之间不互相引用。
- 拿不准时看换一套风格要不要改：要改的留在组件库，不用改的进基础库。基础库对外的名字、参数和返回值改了算不兼容，每套组件库都要跟着改，所以先改[行为规格](mobile/behavior.md)，再改代码。
- `pnpm check` 查这几条边界（`packages/registry-builder/src/boundaries.ts`）：基础库里没有类名、颜色值、字号和组件库的前缀，不引用 `nativewind`；基础库不引用组件库，组件库之间不互相引用；组件库不直接用 `Modal`、`Keyboard`、`usePanGesture`，例外只有停在三档的面板 `snap-sheet`，写在那里的 `NOT_THROUGH_BASE`。
- 应用按文件引用基础库，例如 `@ui/base-native/keyboard`，不带目录。

### 基础库的源码

`packages/base-native/src/` 按行为分目录，一个目录一类行为：

| 目录       | 放什么                                         |
| ---------- | ---------------------------------------------- |
| `motion/`  | 动效：出现和离开、原位换内容、跟着数值走       |
| `press/`   | 按压：点按、切换、震动                         |
| `input/`   | 输入：文字、输入框、键盘                       |
| `picker/`  | 选值：滑块、滚轮、选择器、日历和日期           |
| `overlay/` | 浮层：排队、拖动关闭、面板、菜单、气泡、轻提示 |
| `page/`    | 页面：滚动、宽屏的边距、标签页、轮播           |
| `list/`    | 列表：左滑、下拉刷新、索引条                   |
| `media/`   | 图片和文件：加载、裁剪、文件大小               |

- 目录里直接放的文件就是对外的入口，一个文件一个入口，有哪些见[行为规格](mobile/behavior.md#入口)。
- 只给基础库自己用的放进那一类的 `internal/`，不对外：能算的部分（不引用界面的包，`test/` 里直接测）和只在基础库里传的东西。别的分类也可以引用；不属于哪一类、几类共用的放 `src/internal/`。
- 分类目录里除了 `internal/` 不再分层，`src/` 下不直接放文件。文件名在整个 `src/` 里不重复：引用时不带目录，测试也按文件名找。
- 包内用相对路径引用，`examples/` 和组件库一样按包名引用。
- `package.json` 的 `exports` 按目录生成：增删、挪动、改名以后运行 `pnpm gen:exports`，过期了 `pnpm check` 会报。调整分类只挪文件，组件库和应用不用改。

装源码的三个端：

- 引用时对外的组件和 `common/` 里的写 `@/components/ui/button`，内部部件写 `@/components/ui/parts/wheel`，装进项目以后也在这两个位置。
- `registry.ts` 是这个端的清单配置，登记允许的依赖和对外的组件。新增一个分类目录，还要在 `registry/<端>/tsconfig.json` 和展示应用的 `tsconfig.json` 的 `paths` 里各加一行。

## 展示应用

一个端一个展示应用，在 `apps/showcase-<端>/`；移动端一套组件库一个，在 `apps/showcase-mobile-<风格名>/`。各端的分法相同，各自还有什么见[移动端](mobile/showcase.md)、[管理后台](admin/showcase.md)、[网站](web/showcase.md)、[桌面端](desktop/showcase.md)的展示应用：

- `src/demos/` 放组件示例。分类目录和文件名跟组件源码里的一样，例如 `demos/basic/button.tsx`，每个文件只导出一个组件。对外的组件都要有示例，组件换分类、改名或删掉时示例跟着改，缺了、放错了、多出来的 `pnpm check` 会报。
- 应用里的分类和组件按 `catalog.ts` 或 `registry.ts` 登记的顺序排，新增示例时不用改别的文件。
- 几个示例共用的部件放在 `src/` 里，不放进 `demos/`。
- 移动端第一套另有 `src/components/` 和 `src/combos/`：前者是用组件库拼的成品，后者是它们的示例和组合的矩阵，见[移动端的展示应用](mobile/showcase.md#谁能引用谁)。
- `src/layouts/` 放整页布局，`src/samples/` 放示例数据。谁能引用示例数据各端不同，见各端的展示应用。

## 新增一个端

设计在 `design/<端>/` 定稿以后，按上面的目录在 `registry/<端>/` 里建好 `ui/`、`registry.ts` 和 `tsconfig.json`，`pnpm build` 会生成 `r/<端>/`，展示应用放在 `apps/showcase-<端>/`，文档放在 `docs/<端>/`。各端组件各自实现，互相不引用，不为了统一牺牲操作习惯。

## 文档放哪里

- 设计的说明和覆盖清单放在 `design/`，下面几条说的是代码的文档。
- 只和一个端有关的放 `docs/<端>/`，每个端都是同样四篇：`install.md` 装进项目，`components.md` 组件清单，`conventions.md` 约定，`showcase.md` 展示应用。桌面端多一篇 `shell.md`，写怎么接到 Electron 和 Tauri；移动端多一篇 `behavior.md`，是基础库的行为规格：基础库没有外观，也就没有设计稿，几套组件库都照这一篇做。
- 移动端的四篇写组件库：怎么装、有哪些组件、怎么写、怎么看。不随风格变的行为（返回键、键盘、拖动）只写在 `behavior.md`，别的几篇和设计说明用链接；每套可以不同的数值（时长、宽度上限）留在设计说明里。
- 各端都要看的直接放 `docs/`。同一条规则只写一处，别处用链接。
- 根目录的 `README.md` 只写定位、进度和文档入口，细节不往里加。

## 组织下的仓库

下面的命名规则适用于 design-hatch 组织下的所有仓库：

1. 全小写，单词用 `-` 连接。
2. 不带 `design` 或 `hatch`，组织名已经说明了。
3. 公共仓库用用途命名，如 `ui`、`tokens`、`assets`、`showcase`。

设计和代码默认都放在本仓库。素材太大、用了 Git LFS 仍拖慢仓库时，才把它拆出去，且不按端拆。
