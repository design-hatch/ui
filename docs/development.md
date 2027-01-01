# 开发

## 常用命令

```bash
pnpm build         # 生成主题和安装清单
pnpm check         # 格式、生成结果是否最新、类型、测试
pnpm gen:exports   # 增删、挪动移动端对外的文件后，更新基础库和组件库的 exports
pnpm pack:local    # 移动端的基础库和各套组件库打成本地包，放在 node_modules/.cache/ui-packages/
pnpm pack:local mobile-soft   # 只打一个，写 packages/ 下的目录名
pnpm --filter @ui/showcase-admin dev   # 管理后台的展示应用，打开 http://localhost:5180
pnpm --filter @ui/showcase-web dev     # 网站的展示应用，打开 http://localhost:5190
pnpm --filter @ui/showcase-desktop dev # 桌面端的展示应用，打开 http://localhost:5200
pnpm --filter @ui/showcase-mobile-soft ios
pnpm --filter @ui/showcase-mobile-soft ios --device Jarvis --configuration Release --no-bundler   # 装到 iPhone 真机
pnpm --filter @ui/showcase-mobile-soft android   # 需要 JDK 17，并设好 JAVA_HOME 和 ANDROID_HOME
ORG_GRADLE_PROJECT_reactNativeArchitectures=arm64-v8a pnpm --filter @ui/showcase-mobile-soft android --device SM_S921U --variant release --no-bundler   # 装到 Android 真机
```

移动端的展示应用一套组件库一个。上面写的是第一套，看第二套把 `showcase-mobile-soft` 换成 `showcase-mobile-dense`。两个应用的包名不同，可以同时装在一台手机上；同时开着调试时各用一个 Metro 端口，后面加 `--port 8082` 这样的参数。

## 打包

`pnpm pack:local` 打 `packages/` 下要发布的包（带 `tsconfig.build.json` 的），`--out <目录>` 换放 `.tgz` 的地方。编译在系统临时目录里做，仓库里不出现 `dist/`；`package.json` 的 `exports` 在仓库里指向源码，打包时换成指向 `dist/`，所以不要直接在包目录里 `pnpm publish`。打好以后解开来查，有下面的情况就不留包：

- `exports` 指向的文件没生成；
- 编译后少了字符串（类名都是字符串），或 `"worklet"` 没有单独占一行；
- 包里有 `@/` 开头的引用；
- 组件库的包里带着基础库：抄进来的源码、指到包外面的引用、`node_modules`，或没把它写在 `peerDependencies`。

`pnpm check` 会把全部的包打一遍，还会用展示应用的 Babel 转换（`babel-preset-expo`，带 worklets 插件）把基础库和各套组件库的源码编译一遍：有些错只在这一步出现，例如手势配置里写展开。移动端基础库和组件库的边界也在那里查，规则见[目录](structure.md#组件放哪里)。

### 版本怎么算

移动端的基础库和每套组件库各有各的版本号，每次发布都写更新说明。对外的组件、参数、插槽、变量名和 `classNames` 的部位，改名或删掉都算不兼容；加一个可以不传的不算。只有画面变化也不算，但要在说明里写清楚。基础库里规格注明“只有一套用过”的接口，以后可能会改。

## 装到真机

- `Jarvis` 和 `SM_S921U` 是手机的设备名，换成自己的。Android 的设备名看 `adb devices -l` 里 `model:` 后面那一段。
- Android 第一次连接要先在手机上打开“USB 调试”，插上线后点“允许”，没点之前会显示 `unauthorized`。安装时手机可能弹出“Google Play 保护机制”，问要不要把应用发给 Google 检查，在手机上选一项才会继续装。
- Android 命令最前面那一段是只编手机用的架构，不写会把四种都编一遍，编得更久。
- Release 版把代码打进应用，动画流畅度接近正式应用，用来看动效、手势和震动；它不需要 Metro，所以加 `--no-bundler`，装完就结束。改了代码要重新运行。
- 加了带原生代码的依赖，也要重新运行上面的命令；改了 `app.json`，先在那个展示应用的目录里（例如 `apps/showcase-mobile-soft`）运行 `npx expo prebuild`，它会清空并重新生成 `ios/` 和 `android/`。
- 想边改边看，就去掉后面两个参数，装 Debug 版，手机和电脑要在同一个 Wi-Fi。

## 改了设计变量以后

在 Pencil MCP 里对 `design/foundations/foundations.pen` 运行 `eval(ReadAsset("export-tokens.js"))` 导出 `tokens.json`。移动端每套组件库另有一份 `design/mobile/tokens-<风格名>.json`，里面是这套的全部变量，包括从 `foundations.pen` 同步过去的：对 `mobile-<风格名>.lib.pen` 运行同一个脚本，把整个文件的内容贴进 `input`，开头的 `style` 改成风格名。两边的共用变量不一致时 `pnpm check` 会报。再运行 `pnpm build`，设计稿和生成结果一次提交。展示应用不会自动更新主题，要用 `expo start --clear` 重启。

## 试装没推送的改动

在本仓库运行 `pnpm serve:registry`，把项目里的清单地址临时换成 `http://localhost:4873/r/admin/{name}.json`，网站是 `r/web/`，桌面端是 `r/desktop/`。移动端是包，用上面的 `pnpm pack:local`。
