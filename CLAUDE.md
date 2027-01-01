# 开发约定

- 改动前先读 `docs/structure.md`、`docs/conventions.md` 和要改的那个端的 `docs/<端>/conventions.md`；改展示应用再读 `docs/<端>/showcase.md`，命令见 `docs/development.md`。
- 设计以 `design/` 为准：写组件前先用 Pencil MCP 读对应组件的规格，不凭截图猜数值。设计有问题先改设计，不在代码里另做一套。
- `packages/tokens/dist/` 和 `r/` 是生成的，不手改；改完源码或设计变量运行 `pnpm build`，一起提交。
- 脚本和配置用 TypeScript，不加 JS 文件，只有要在 Pencil 里运行的 `design/foundations/export-tokens.js` 和 `export-brand.js` 例外；文件放哪里见 `docs/structure.md`。
- 代码的文档写在 `docs/`，怎么分见 `docs/structure.md`；设计的说明和代码分开，写在 `design/`。`README.md` 只写定位、进度和文档入口，不往里加细节。
- 完成前运行 `pnpm check`，并在展示应用里看过浅色和深色。
- 不放业务内容、品牌素材和 Apple 标志（包括 Apple Pay）；微信这类第三方登录的标志、支付宝这类支付方式的标志和默认的品牌商标可以放，规则见 `docs/logos.md`。

# 设计约定

改 `design/` 时适用。

- 设计与业务无关，定位和设计原则见 `design/README.md`。不放具体项目的设计、品牌素材和业务文案；项目的设计放在项目自己的仓库。
- 仓库按公开的标准整理：不放不许分发的素材，例如 Apple（包括 Apple Pay）和银联的标志，规则见 `design/foundations/README.md` 的“第三方标志”。
- 设计工具为 Pencil，源文件为 `.pen`。只通过 Pencil MCP 工具读写 `.pen`，不要用 Read、Grep 或 shell 直接读取或修改内容。
- 开始设计前，先读 `design/foundations/` 和对应的 `design/<端>/README.md`。
- 以覆盖清单为准：清单里没有的先补清单，设计完成并检查过再勾选。
- 颜色、字体、间距、圆角引用 `design/foundations/` 的变量，不写死数值；颜色只用 `color-` 语义色，不直接用 `palette-`。
- 各端共用的变量只在 `design/foundations/foundations.pen` 里改（移动端某一套库独有的除外，例如输入框高、列表行高，放在那一套的 `*.lib.pen` 里），改完同步到各端的组件库 `*.lib.pen`，并核对两边一致；再按 `docs/development.md` 导出给代码。
- 组件只放在 `*.lib.pen`，布局只放在 `*-layouts.pen`，布局引用组件库里的组件和变量，不复制、不另建。移动端用组件库拼出来的成品例外：放在布局文件的“拼好的组件”页，见 `design/mobile/README.md`。
- 组件用 `variants` 组织类型、尺寸和状态；同一部件在各变体里保持同名，实例切换变体时内容才不会丢。
- Pencil 的宽高不能绑定变量，按 `design/foundations/README.md` 的 `size-` 规格写数值。
- Pencil 调用超时不代表失败，先查文档状态再决定是否重试，避免重复创建。
- 各端差异明显的组件各自设计，不为了统一而牺牲该端的操作习惯。
