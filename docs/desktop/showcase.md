# 桌面端：展示应用

代码在 `apps/showcase-desktop/src/`，用 Vite + React，分法和移动端相同：`demos/` 放示例，`layouts/` 放页面，照 workspace 的 `desktop-layouts.pen` 拼；`samples/` 是示例数据，只由 `layouts/screens/` 引用，页面里不引用。

命名、登记和不引用路由这几条各端相同，见[共用约定](../conventions.md#展示应用里的页面)。桌面端另外这些：

## 地址和台子

- 每一屏有两个地址：`/layout/主窗口_双栏` 只有这一屏，装进项目就是这个样子；`/window/主窗口_双栏` 把它放进一个能拖动大小的窗口，可以换平台、深浅色，看没有焦点时的样子。
- `stage/` 是窗口外面的东西：桌面、任务栏、macOS 屏幕顶部的菜单栏。真的应用里都由系统画，不要抄进项目。

## 检查脚本

改完组件或页面，先开着展示应用，再在 `apps/showcase-desktop` 里跑。它们用本机的 Chrome，不弹出窗口：

```bash
node scripts/check-demos.ts dialog popover            # 组件：溢出、读屏名称、按完以后焦点在哪
node scripts/check-screens.ts layout:主窗口_双栏       # 整屏：裁掉的、挡住的、Tab 走一圈、点了没反应的
node scripts/shot.ts --out /tmp/图 --scheme both --platform both button layout:主窗口_双栏   # 截图
```

`compare.ts` 把截图和设计稿拼在一起对照，设计稿的图要先从 workspace 导出。每个脚本开头写了参数和查什么。
