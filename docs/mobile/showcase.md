# 移动端：展示应用

代码在 `apps/showcase-mobile/src/`，有三个入口：

- “组件”逐个看各种样子。示例在 `demos/`，文件和组件同名，只导出一个组件；对外的组件都要有示例，`pnpm check` 会查；目录按 `registry.ts` 的分类和登记的顺序排，新增时不用改别的文件。
- “页面”照 workspace 的 `mobile-layouts.pen` 拼成整屏，写在 `layouts/`。
- “应用”把页面连成一个能走通的示例应用，打开前可以换品牌色，选从哪开始和网络情形，入口在 `sample-entry.tsx`。

`src/app/` 是 `expo-router` 的路由，只管换页和传数据。`plugins/` 是改原生工程的 Expo 配置插件。应用图标是 `assets/icon.png` 和 `assets/icon-foreground.png`（Android 用，透明底），照 workspace 的 `foundations/logos/brand/` 画，商标或品牌色变了要重做。

## 页面

命名、登记和不引用路由这几条各端相同，见[共用约定](../conventions.md#展示应用里的页面)。移动端另外这些：

- 每个状态能单独打开，直接停在画板画的样子，和设计稿并排对照；从链接也能打开，例如 `ui-showcase://layout/框架_首次加载`，中文要先编码。
- 提交类的回调没成功时返回原因，页面用横幅写出来，照 `sign-up.tsx` 的 `SignUpFailure`；抛出错误也要接住，不能让按钮停在加载。
- 会一直加载的长列表：通栏的用组件 `FlatList`；一条一张卡片的用 React Native 的 `FlatList`，照 `recommend.tsx`，要下拉刷新就在 `renderScrollComponent` 里换成 `PullRefresh`。

## 示例数据和照片

- 示例数据只由 `src/layouts/screens/` 和 `src/app/` 引用：几类布局共用的放 `src/layouts/sample-data.ts`，只有一类用的放在那一类的登记文件里。
- 示例内容照抄设计稿，“今天”固定是 2026 年 12 月 23 日。只有日历上的小圆点跟着真实日期走。
- 照片从 workspace 的 `platforms/mobile/assets/photos/` 复制到 `assets/photos/`，用到哪张复制哪张。

## 示例应用

- “应用”里打开的示例应用是能走通的流程，路由在 `src/app/sample/`，用的是同一批页面：登录和退出，搜索、详情、报名、评论和收藏，消息和对话，资料、设置和帮助。还没接上的去处点了提示“这里还没做”。840 宽以上时，首页和活动详情、消息和对话左右并排：分栏在 `two-pane.tsx`，右栏打开了什么、折叠和展开时怎么在右栏和单独一页之间换，在 `details.tsx`。
- 示例应用里几页共用的内容在 `session.tsx`：登录没有、资料、收藏、报名、评论。要登录才能做的事都经过 `need`：没登录先去登录，登录完接着做刚才那件。从入口页打开一次就重新开始一次。
- 示例应用里假装连服务器的地方都用 `network.tsx` 的 `request`，打开就要内容的页面用 `useLoad`，不自己写等待。这样入口页选的“慢、断网、出错”对每一页都起作用。断网时同一件事试到第三次就连上，出错时再试一次就好。
- 示例应用能换的品牌色在 `brand-colors.ts`，加一套以后 `test/` 会检查对比度。边用边换靠 `brand.tsx` 的 `BrandScope`：只有它里面的内容变，“组件”和“页面”一直是默认的蓝色，才能和设计稿对照。NativeWind 默认把只声明一次的变量写成固定值，所以 `metro.config.ts` 里排除了品牌色阶；项目只在 CSS 里换肤的话不用这样配。
