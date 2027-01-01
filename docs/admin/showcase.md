# 管理后台：展示应用

代码在 `apps/showcase-admin/src/`，用 Vite + React，分法和移动端相同：`demos/` 放组件的示例，`combos/` 放成品的登记和示例，`layouts/` 放页面，照 `design/admin/admin-layouts.pen` 拼；`components/` 放用组件库拼的成品；`samples/` 是示例数据，页面里不引用，由 `layouts/screens/` 接上去。外壳用的就是这里的侧边菜单和顶部栏。

左边的菜单有三组：

- “组件”逐个看各种样子，分类和顺序照 `packages/admin/catalog.ts`。
- “组合”看用组件库拼出来的成品，和组件一样能单独打开，例如 `/component/file-upload`、`/category/上传和导入`。
- “页面”是拼成的整屏。

命名、登记和不引用路由这几条各端相同，见[共用约定](../conventions.md#展示应用里的页面)。管理后台另外这些：

## 地址和框架

- 地址是 `/layout/框架_侧边导航` 这样。链接传 `href`，由 `main.tsx` 的 `LinkProvider` 交给路由，要换一屏的用回调，在 `screens/` 里用 `use-go.ts`、`use-back.ts` 接上。换一屏整页都会重新打开，要留住的（例如现在是哪个组织）记在外面。
- 框架是 `admin-frame.tsx`，在 `screens/` 里用 `in-frame.tsx` 把一页放进去；登录这类没有菜单的用 `account-frame.tsx`。概览、表单这类整页滚动的，外面套 `page-body.tsx`；详情用 `detail-frame.tsx`，设置用 `settings-frame.tsx`；列表不套，表格自己滚动。
- 列表的筛选、排序和页码变了会调 `onStateChange`，写不写进网址由项目定。

## 成品

- `components/` 相当于项目里自己的 `components/`：组件库只给控件和容器，上传、看板卡片、操作记录、任务进度这类带内容的由应用拼，清单见[组件清单](components.md#不在组件库里的成品)。它只引用组件库和同目录的文件，换个项目能原样拿走；只有一个页面用的，写在那个页面里。
- 原来在组件库里的，和单独看得出样子的，在 `combos/products.ts` 里分组登记，示例放 `combos/products/` 里同名的文件，一个文件导出一个组件。源码、登记和示例对不上，或者和组件重名，`pnpm check` 会报。
- `page-states`、`meta-line` 这类要放进别的组件才看得出样子的不登记，在用到它们的页面和示例里看。
- 没有内容、没有结果、没加载出来、没有权限的图标和说法在 `page-states.tsx`，页面只改和自己有关的那几句。

## 宽度不同时

- 同一页在不同宽度下是同一份代码，不另做手机版。只换列数、间距的用 `md:`、`xl:`，要换一套内容的（表格换成卡片、按钮挪到底部）用 `use-screen.ts`：768 以下是手机，1280 以下是平板。手机上固定在底部的按钮用 `bottom-bar.tsx`，顶部栏的标题和返回由 `admin-frame.tsx` 按面包屑写，要写别的就传 `title`、`back`。填到一半的内容、搜索框和焦点，窗口变宽变窄时都不能丢。
- “窄屏适配”的 7 屏是别的屏在窄窗口里的样子。在宽窗口里打开时，正中放一个画板那么大的框，里面是同一个地址；窗口本来就窄时直接是页面，和设计稿对照就用画板的尺寸打开。

## 提交和表单

- 交给接口的操作都是没成功时返回原因，由 `use-submit.ts` 或 `attempt.ts` 接住，抛出错误也算。结果写在页面上的，要用 `use-here.ts` 看人还在不在：已经离开了就改用轻提示，也不再跳页。
- 填了一半要离开时问一声，都在 `leave-dialog.tsx`：弹窗和抽屉用 `useLeaveGuard`：`leave` 传给 `onOpenChange`，`onSubmit` 外面包一层 `submitting`，提交成功后就不再问；换页面由路由拦下来再打开 `LeaveDialog`，接法见 `screens/guarded.tsx`。
- 整页的表单用 `form-page.tsx`，自动存草稿、检查出错和发布都在里面；字段和检查规则用 `use-form.tsx`、`form-check.ts`。弹窗里的表单用 `form-dialog.tsx`。

## 看板、任务和导入

- 看板和日程的拖动用 `use-pointer-drag.ts`，没有另外装库；拖不了的人用卡片菜单里的“移到”，或者打开来改时间。
- 有两种“任务”：`task.ts`、`use-tasks.ts` 是看板上的；`task-store.ts`、`task-records.tsx` 是导入和导出的，进度走到哪里记在外面，换了页面还在。
- 导入只在浏览器里读 CSV 来核对，写法见 `csv.ts`、`import-check.ts`；xlsx 由接口解析。下载的 CSV 会处理好以 `=`、`+` 这类开头的字，用表格软件打开时不会当成公式。

## 逻辑和素材

- 筛选、检查和时间的写法这些不依赖界面的，单独放一个 `.ts` 文件，在 `test/` 里有测试。
- 插画和照片从 `design/admin/assets/` 复制到 `src/assets/`，用到哪张复制哪张。
