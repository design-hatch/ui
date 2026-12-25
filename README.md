# ui

design-hatch 的组件代码。设计在 [workspace](https://github.com/design-hatch/workspace)，这里把它写成各端能直接用的源码，不放任何业务内容。

现在只有移动端的一部分，处于试点阶段。

## 目录

```text
packages/tokens/            设计变量：从 workspace 同步 tokens.json，生成各端主题
packages/registry-builder/  把组件源码生成安装清单，在本机试装
registry/mobile/            移动端组件源码，React Native + NativeWind
r/                          由源码生成的安装清单，要提交，不手改
apps/showcase-mobile/       展示应用，对照设计稿用
test/                       针对整个仓库的检查，例如不留 JS 文件
```

各目录里面：

- 两个包的结构相同：`src/` 是逻辑，`scripts/` 是命令入口，`test/` 是测试。`packages/tokens` 另有 `design/`（同步来的变量和它取自哪个设计提交）和 `dist/`（生成的主题）。
- `registry/mobile/ui/` 里的文件都会装进项目，平铺，一个组件一个文件；`registry.ts` 是这个端的清单配置，登记对外的组件（标题和分类）和允许的依赖。分类用设计稿组件库的页面名，不为它另建子目录。
- 展示应用的代码在 `src/`，每个组件的示例在 `src/demos/`，文件和组件同名，只导出一个组件。对外的组件都要有示例，`pnpm check` 会查。示例按 `registry.ts` 的分类分页、按登记的顺序排列，新增时不用改别的文件。
- 类型检查的选项写在根目录：`tsconfig.base.json` 是各处共用的，`tsconfig.node.json` 给由 Node 直接运行的脚本和测试用，各目录自己的 `tsconfig.json` 继承其中一份。

其他端按 `registry/<端>/` 增加，样式定稿以后再写：建好 `ui/` 和 `registry.ts`，`pnpm build` 会生成 `r/<端>/`，展示应用放在 `apps/showcase-<端>/`。各端组件各自实现，互相不引用，不为了统一牺牲操作习惯。

## 组件进度

| 组件                                                | 文件                             | 状态                           |
| --------------------------------------------------- | -------------------------------- | ------------------------------ |
| 按钮 Button                                         | `button.tsx`                     | 完成                           |
| 图标按钮 IconButton                                 | `icon-button.tsx`                | 完成                           |
| 文本框 TextField                                    | `text-field.tsx`                 | 完成；区号还没做               |
| 列表项 ListItem、列表分组 ListGroup、分割线 Divider | `list.tsx`                       | 完成；分割线的“文字”类型还没做 |
| 头像 Avatar、头像组 AvatarGroup                     | `avatar.tsx`                     | 完成                           |
| 标签 Tag                                            | `tag.tsx`                        | 完成                           |
| 徽标 Badge                                          | `badge.tsx`                      | 完成                           |
| 底部弹层 BottomSheet                                | `bottom-sheet.tsx`               | 完成                           |
| 对话框 Dialog                                       | `dialog.tsx`                     | 完成                           |
| 整页状态 PageState                                  | `page-state.tsx`                 | 完成                           |
| 状态图标 StatusIcon、加载图标 Spinner               | `status-icon.tsx`、`spinner.tsx` | 完成                           |

已在 iOS 和 Android 模拟器上检查过，还没有用真机检查。

设计稿“动效”一节的过渡，从底部弹层开始的新组件都做了；在它之前的 14 个还没补：按下、选中和文本框的标签是直接切换，对话框用系统自带的淡入，加载图标不理会“减弱动态效果”。

Android 上“下拉到可以松手、左滑过一半”的震动，设计稿写的是 `GESTURE_THRESHOLD_ACTIVATE`，`expo-haptics` 没有这一种，用了相近的 `GESTURE_START`。

## 约定

- 组件、变体和状态的英文名与设计稿一致。
- 颜色、圆角、字号、影子只用主题里的类名，不写死数值。类名都带 `ui-` 前缀，例如 `color-brand-solid` 对应 `bg-ui-brand-solid`、`radius-xl` 对应 `rounded-ui-xl`，这样装进已有项目时不会和它的主题重名。间距和字重直接用 Tailwind 自带的，数值相同。
- 不能写类名的地方（SVG、占位文字）用 `useColor("brand-text")` 取色。
- 字号固定，不跟随系统的字号设置：文字和输入框都从 `text.tsx` 引入，在那里统一关掉缩放。
- 高度写成最小高度，文字换行时跟着长高。
- 传进组件的 `className` 只用来排布，例如 `flex-1`。
- 组件能用的依赖登记在 `registry/mobile/registry.ts` 的 `peers` 里，要加新的先在那里登记。
- 动效：按下和选中只换颜色，写类名 `transition-colors duration-100`，按下时叠一层的用 `press-layer.tsx`；其他的用 `motion.ts` 里的时长和缓动，不另写数值。`withTiming` 会自动跟随“减弱动态效果”，循环的动画要自己停。
- 盖住整个屏幕的（弹层、抽屉、菜单）都放进 `overlay.tsx`。震动只用 `haptics.ts` 里列出的几种时机。
- `Animated.View` 不认类名：动画写在它的 `style` 里，样式写在它里面的 `View` 上。
- 脚本和配置都用 TypeScript，由 Node 直接运行，不加 JS 文件，`pnpm check` 会拦住。Node 只是把类型去掉，所以不用 `enum` 这类要编译的写法。`postcss.config.json` 是例外：Expo 不认 TS 写的 PostCSS 配置，内容又只是数据，所以写成 JSON。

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

1. 项目里要有 NativeWind 5 和 `react-native-svg`。带动画、手势的组件还要用到 `react-native-reanimated`、`react-native-worklets`、`react-native-gesture-handler`、`react-native-safe-area-context` 和 `expo-haptics`；应用最外层套上 `GestureHandlerRootView` 和 `SafeAreaProvider`。再在 `components.json` 里登记清单地址：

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
5. 项目有自己的 `Text`、`TextInput` 时，把装好的 `text.tsx` 改成转发，并保留 `allowFontScaling={false}`；有自己的震动封装时，`haptics.ts` 也可以改成转发。

装好的源码归项目所有。以后要更新，加 `--overwrite` 重新安装，再用 git 核对差异；`text.tsx` 这类改过的文件会被覆盖，要还原回来。

没推送的改动想先试装：在本仓库运行 `pnpm serve:registry`，把项目里的清单地址临时换成 `http://localhost:4873/r/mobile/{name}.json`。
