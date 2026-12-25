# 开发约定

- 定位、目录、命名和命令见 `README.md`，改动前先读。
- 设计以 workspace 仓库为准：写组件前先用 Pencil MCP 读对应组件的规格，不凭截图猜数值。设计有问题先改设计，不在代码里另做一套。
- `packages/tokens/dist/`、`packages/tokens/tokens.json` 和 `r/` 都是生成的，不手改；改完源码运行 `pnpm build`，一起提交。
- 完成前运行 `pnpm check`，并在展示应用里看过浅色、深色和特大字号。
- 不放业务内容、品牌素材和 Apple 标志。
