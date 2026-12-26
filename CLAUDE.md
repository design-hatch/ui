# 开发约定

- 定位、目录、命名和命令见 `README.md`，改动前先读。
- 设计以 workspace 仓库为准：写组件前先用 Pencil MCP 读对应组件的规格，不凭截图猜数值。设计有问题先改设计，不在代码里另做一套。
- `packages/tokens/dist/`、`packages/tokens/design/` 和 `r/` 是生成或同步来的，不手改；改完源码运行 `pnpm build`，一起提交。
- 脚本和配置用 TypeScript，不加 JS 文件；文件放哪里见 `README.md` 的“目录”。
- 完成前运行 `pnpm check`，并在展示应用里看过浅色和深色。
- 不放业务内容、品牌素材和 Apple 标志（包括 Apple Pay）；微信这类第三方登录的标志、支付宝这类支付方式的标志和默认的品牌商标可以放，规则见 `README.md`。
