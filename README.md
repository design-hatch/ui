# ui

design-hatch 的设计稿和组件代码。设计在 [`design/`](design/README.md)，代码把它写成各端能直接用的组件，都不放任何业务内容。

| 端       | 组件               | 整页布局      |
| -------- | ------------------ | ------------- |
| 移动端   | 设计稿里的都写好了 | 98 屏都拼好了 |
| 管理后台 | 设计稿里的都写好了 | 71 屏都拼好了 |
| 网站     | 设计稿里的都写好了 | 49 屏都拼好了 |
| 桌面端   | 设计稿里的都写好了 | 53 屏都拼好了 |

都还没在正式项目里用过。移动端在空的 Expo 项目里、管理后台和桌面端在空的 Vite 项目里、网站在空的 Next.js 项目里试装过。

## 装进项目

每个端一个包，再加它用的行为基础库，都还没发布，先用本地打出的包：

| 端       | 组件库        | 行为基础库        |
| -------- | ------------- | ----------------- |
| 移动端   | `@ui/mobile`  | `@ui/base-native` |
| 管理后台 | `@ui/admin`   | `@ui/base-web`    |
| 网站     | `@ui/web`     | `@ui/base-web`    |
| 桌面端   | `@ui/desktop` | `@ui/base-web`    |

怎么打包、字体和主题怎么接，各端不一样，照下面“装进项目”那一行的文档做。

## 文档

按端分的：

|          | 移动端                               | 管理后台                              | 网站                            | 桌面端                                |
| -------- | ------------------------------------ | ------------------------------------- | ------------------------------- | ------------------------------------- |
| 装进项目 | [移动端](docs/mobile/install.md)     | [管理后台](docs/admin/install.md)     | [网站](docs/web/install.md)     | [桌面端](docs/desktop/install.md)     |
| 接到外壳 |                                      |                                       |                                 | [桌面端](docs/desktop/shell.md)       |
| 组件清单 | [移动端](docs/mobile/components.md)  | [管理后台](docs/admin/components.md)  | [网站](docs/web/components.md)  | [桌面端](docs/desktop/components.md)  |
| 约定     | [移动端](docs/mobile/conventions.md) | [管理后台](docs/admin/conventions.md) | [网站](docs/web/conventions.md) | [桌面端](docs/desktop/conventions.md) |
| 行为规格 | [移动端](docs/mobile/behavior.md)    |                                       |                                 |                                       |
| 展示应用 | [移动端](docs/mobile/showcase.md)    | [管理后台](docs/admin/showcase.md)    | [网站](docs/web/showcase.md)    | [桌面端](docs/desktop/showcase.md)    |

各端共用的：

| 文档                            | 什么时候看                                       |
| ------------------------------- | ------------------------------------------------ |
| [换肤](docs/theming.md)         | 换成自己的品牌色                                 |
| [升级](docs/updating.md)        | 升级管理后台、网站、桌面端装好的包               |
| [设计稿](design/README.md)      | 看设计原则，或把组件库取到项目里                 |
| [标志和商标](docs/logos.md)     | 用到第三方登录、支付方式的标志，或换成自己的商标 |
| [目录](docs/structure.md)       | 找文件放在哪里，新增组件、分类或一个端           |
| [共用约定](docs/conventions.md) | 改这个仓库的代码之前                             |
| [开发](docs/development.md)     | 查命令、装到真机、导出设计变量、试装没推送的改动 |

## 在本地看

需要 Node 24 以上和 pnpm。展示应用里能逐个看组件，也能看拼好的整页：

```bash
pnpm install
pnpm --filter @ui/showcase-mobile ios   # 移动端，在 iOS 模拟器里看
pnpm --filter @ui/showcase-admin dev    # 管理后台，打开 http://localhost:5180
pnpm --filter @ui/showcase-web dev      # 网站，打开 http://localhost:5190
pnpm --filter @ui/showcase-desktop dev  # 桌面端，打开 http://localhost:5200
```

## 许可

代码和设计稿用 [MIT 许可证](LICENSE)，可以自由使用、修改和用在商业项目里。图标取自 Lucide 等项目，它们的许可证见[第三方声明](docs/third-party-notices.md)。

微信、微信支付、支付宝的名称和标志是各自公司的商标，不在 MIT 许可范围内，这里收录它们不表示与这些公司有合作。用在自己的项目里之前，先确认符合对方的品牌规范。
