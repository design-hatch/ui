# ui

design-hatch 的组件代码。设计在 [workspace](https://github.com/design-hatch/workspace)，这里把它写成各端能直接用的源码，不放任何业务内容。

现在只有移动端的一部分，处于试点阶段。

## 目录

```text
packages/tokens/       设计变量：从 workspace 同步 tokens.json，生成各端主题
registry/mobile/       移动端组件源码，React Native + NativeWind
r/                     由源码生成的安装清单，要提交，不手改
apps/showcase-mobile/  展示应用，对照设计稿用
scripts/               生成清单、在本机试装
```

其他端按 `registry/<端>/` 增加，样式定稿以后再写。各端组件各自实现，不为了统一牺牲操作习惯。

## 组件进度

| 组件                                                | 文件                             | 状态                           |
| --------------------------------------------------- | -------------------------------- | ------------------------------ |
| 按钮 Button                                         | `button.tsx`                     | 完成                           |
| 文本框 TextField                                    | `text-field.tsx`                 | 完成；区号还没做               |
| 列表项 ListItem、列表分组 ListGroup、分割线 Divider | `list.tsx`                       | 完成；分割线的“文字”类型还没做 |
| 对话框 Dialog                                       | `dialog.tsx`                     | 完成                           |
| 整页状态 PageState                                  | `page-state.tsx`                 | 完成                           |
| 状态图标 StatusIcon、加载图标 Spinner               | `status-icon.tsx`、`spinner.tsx` | 完成                           |

已在 iOS 和 Android 模拟器上检查过，还没有用真机检查。

## 约定

- 组件、变体和状态的英文名与设计稿一致。
- 颜色、圆角、字号、影子只用主题里的类名，不写死数值。类名都带 `ui-` 前缀，例如 `color-brand-solid` 对应 `bg-ui-brand-solid`、`radius-xl` 对应 `rounded-ui-xl`，这样装进已有项目时不会和它的主题重名。间距和字重直接用 Tailwind 自带的，数值相同。
- 不能写类名的地方（SVG、占位文字）用 `useColor("brand-text")` 取色。
- 字号固定，不跟随系统的字号设置：文字和输入框都从 `text.tsx` 引入，在那里统一关掉缩放。
- 高度写成最小高度，文字换行时跟着长高。
- 传进组件的 `className` 只用来排布，例如 `flex-1`。
- 组件的依赖只有 `nativewind` 和 `react-native-svg`。要加新的，先在 `scripts/build-registry.mjs` 登记。

## 常用命令

```bash
pnpm sync:tokens   # 从同级的 workspace 仓库取最新变量，记下设计提交
pnpm build         # 生成主题和安装清单
pnpm check         # 格式、生成结果是否最新、类型、测试
pnpm --filter @ui/showcase-mobile ios
pnpm --filter @ui/showcase-mobile android   # 需要 JDK 17，并设好 JAVA_HOME 和 ANDROID_HOME
```

改了变量以后：在 workspace 里导出 `tokens.json` 并提交，再到这里依次运行 `sync:tokens` 和 `build`。展示应用不会自动更新主题，要用 `expo start --clear` 重启。

## 装进项目

1. 项目里要有 NativeWind 5 和 `react-native-svg`，并有 `components.json`，在里面登记清单地址：

   ```json
   "registries": {
     "@ui-mobile": {
       "url": "https://raw.githubusercontent.com/design-hatch/ui/main/r/mobile/{name}.json",
       "headers": { "Authorization": "Bearer ${UI_REGISTRY_TOKEN}" }
     }
   }
   ```

2. 安装，依赖的部件会自动带上。令牌只放在环境变量里，不写进文件：

   ```bash
   UI_REGISTRY_TOKEN=$(gh auth token) npx shadcn@4.24.1 add @ui-mobile/theme @ui-mobile/button
   ```

3. 在全局 CSS 的最后引入 `ui-theme.css`，并把 `:root` 的 `font-size` 设为 16px。
4. 换肤：另建一个 CSS，覆盖 `--ui-palette-brand-50` 到 `--ui-palette-brand-950`，写在主题之后。对比度要求见 workspace 的 `foundations/README.md`。
5. 项目有自己的 `Text`、`TextInput` 时，把装好的 `text.tsx` 改成转发，并保留 `allowFontScaling={false}`。

装好的源码归项目所有。以后要更新，加 `--overwrite` 重新安装，再用 git 核对差异；`text.tsx` 这类改过的文件会被覆盖，要还原回来。

没推送的改动想先试装：在本仓库运行 `pnpm serve:registry`，把项目里的清单地址临时换成 `http://localhost:4873/r/mobile/{name}.json`。
