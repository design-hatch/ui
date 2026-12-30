# 移动端：展示应用

代码在 `apps/showcase-mobile/src/`，有三个入口：

- “组件”逐个看各种样子，两套组件库在这里切换，见[两套组件库](#两套组件库)。示例在 `demos/`，怎么放见[目录](../structure.md#展示应用)。
- “页面”照 `design/mobile/mobile-soft-layouts.pen` 拼成整屏，写在 `layouts/`。
- “应用”把页面连成一个能走通的示例应用，打开前可以换品牌色，选从哪开始和网络情形，入口在 `sample-app/entry.tsx`。

`src/app/` 是 `expo-router` 的路由，只管换页和传数据。应用图标是 `assets/icon.png` 和 `assets/icon-foreground.png`（Android 用，透明底），照 `design/foundations/logos/brand/` 画，商标或品牌色变了要重做。

## 两套组件库

- “组件”最上面选看哪一套，只列那一套有的。打开应用时是第一套 `soft`；第二套 `dense` 只有几个组件，用来验证两套能共用 `@ui/base-native` 里的行为。
- 从链接打开时，第二套在后面加 `?style=dense`，例如 `ui-showcase://component/button?style=dense`、`ui-showcase://category/反馈?style=dense`（中文要先编码）。不加就是第一套。
- “页面”和“应用”只有第一套。展示应用自己的顶部栏、目录和示例标题也一直用第一套，看第二套时只换页面底色和组件。
- 新增一套：在 `gallery.tsx` 的 `STYLES`、`styleFrom` 和 `components` 里加上，示例放进 `demos/<风格名>/`，`global.css` 引入它的主题。

## 谁能引用谁

`src/` 里按用处分目录，引用只朝一个方向，`pnpm check` 会查。组件哪里都能引用，表里只写展示应用自己的文件：

| 目录               | 放什么                                                 | 能引用                         |
| ------------------ | ------------------------------------------------------ | ------------------------------ |
| `layouts/`         | 页面，和页面自己的部件、逻辑                           | 组件、同目录的文件             |
| `samples/`         | 示例数据，和假装加载、上传、对话的 `fake-*`            | 页面里的类型                   |
| `layouts/screens/` | 每类布局的登记：把示例数据接到页面上，停在画板画的状态 | 页面、`samples/`               |
| `sample-app/`      | 示例应用的状态和接线                                   | 页面、`samples/`               |
| `demos/`           | 组件示例                                               | `samples/`、根目录里示例的部件 |
| `app/`             | 路由                                                   | 都可以                         |

- 根目录只放几处都用的：展示应用自己的外壳（`gallery.tsx`、`demo-page.tsx`、`theme.ts`），示例的部件（`section.tsx`、`pane.tsx` 这些），还有 `sample-icons.tsx`、`sample-map.tsx` 和 `soon.ts`。
- `sample-icons.tsx` 是业务图标，`sample-map.tsx` 是自己画的地图底图，代替的是项目里的图标库和地图控件，所以页面也可以引用。
- 单独看一屏时才用得到的框架放在 `layouts/screens/`，例如放上底部标签栏的 `tab-frame.tsx`，不放在页面旁边。

## 页面

命名、登记和不引用路由这几条各端相同，见[共用约定](../conventions.md#展示应用里的页面)。移动端另外这些：

- 每个状态能单独打开，直接停在画板画的样子，和设计稿并排对照；从链接也能打开，例如 `ui-showcase://layout/框架_首次加载`，中文要先编码。
- 普通页面外面用组件库的 `Page`，整页状态放进 `StateArea`；几页一起滑、封面铺到顶、分步切换的自己拼。
- 提交类的回调没成功时返回原因，页面用横幅写出来，照 `sign-up.tsx` 的 `SignUpFailure`；抛出错误也要接住，不能让按钮停在加载。
- 会一直加载的长列表：通栏的用组件 `FlatList`；一条一张卡片的用 React Native 的 `FlatList`，照 `recommend.tsx`，要下拉刷新就在 `renderScrollComponent` 里换成 `PullRefresh`。

## 示例数据和照片

- 示例数据放 `src/samples/`，一份内容一个文件，例如 `favorites.ts`，几类布局共用的在 `data.ts`。只有一个登记文件用的，可以直接写在那个登记文件里。
- 页面里不写示例数据，也不引用 `samples/`：内容都从参数传进来，类型写在页面文件里，`samples/` 再从页面引用类型。
- 假装加载、上传、对话和提交的写在 `samples/fake-*`，例如 `fake-load.ts` 的 `wait`。
- 示例内容照抄设计稿，“今天”固定是 2026 年 12 月 23 日。只有日历上的小圆点跟着真实日期走。
- 照片从 `design/mobile/assets/photos/` 复制到 `assets/photos/`，用到哪张复制哪张。只在 `samples/` 和登记文件里引用，页面里不引用。

## 示例应用

- “应用”里打开的示例应用是能走通的流程，路由在 `src/app/sample/`，状态和接线在 `src/sample-app/`，下面提到的文件都在这个目录里。用的是同一批页面：登录和退出，搜索、详情、报名、评论和收藏，消息和对话，资料、设置和帮助。还没接上的去处点了提示“这里还没做”。840 宽以上时，首页和活动详情、消息和对话左右并排：分栏在 `two-pane.tsx`，右栏打开了什么、折叠和展开时怎么在右栏和单独一页之间换，在 `details.tsx`。
- 示例应用里几页共用的内容在 `session.tsx`：登录没有、资料、收藏、报名、评论。要登录才能做的事都经过 `need`：没登录先去登录，登录完接着做刚才那件。从入口页打开一次就重新开始一次。
- 示例应用里假装连服务器的地方都用 `network.tsx` 的 `request`，打开就要内容的页面用 `useLoad`，不自己写等待。这样入口页选的“慢、断网、出错”对每一页都起作用。断网时同一件事试到第三次就连上，出错时再试一次就好。
- 示例应用能换的品牌色在 `brand-colors.ts`，加一套以后 `test/` 会检查对比度。边用边换靠 `brand.tsx` 的 `BrandScope`：只有它里面的内容变，“组件”和“页面”一直是默认的蓝色，才能和设计稿对照。NativeWind 默认把只声明一次的变量写成固定值，所以 `metro.config.ts` 里排除了品牌色阶；项目只在 CSS 里换肤的话不用这样配。
