# 桌面端：展示应用

代码在 `apps/showcase-desktop/src/`，用 Vite + React。`demos/` 放示例，`layouts/` 放页面，照 workspace 的 `desktop-layouts.pen` 拼。

## 谁能引用谁

按用处分目录，引用只朝一个方向，`pnpm check` 会查。组件哪里都能引用，表里只写展示应用自己的文件：

| 目录               | 放什么                                                                  | 能引用                         |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------ |
| `layouts/`         | 页面，和页面自己的部件、逻辑                                            | 组件、同目录的文件             |
| `samples/`         | 示例数据，和假装连服务器的 `fake-request.ts`                            | 页面里的类型和常量             |
| `layouts/screens/` | 每类布局的登记，和 `*-window.tsx`：把示例数据、窗口外框、换屏接到页面上 | 页面、`samples/`、`stage/`     |
| `stage/`           | 窗口外面的东西，见下面                                                  | 页面里的命令表                 |
| `demos/`           | 组件示例                                                                | `samples/`、根目录的 `row.tsx` |

根目录放展示应用自己的外壳。

## 页面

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
