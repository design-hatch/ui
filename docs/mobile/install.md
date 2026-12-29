# 移动端：装进项目

## 安装

1. 项目里要有 NativeWind 5 和 `react-native-svg`。`react-native` 要 0.88.2 或更新：0.88.1 在 Android 15 以上，刚好放满的文字会少掉最后一个字。带动画、手势的组件还要用到 `react-native-reanimated`、`react-native-worklets`、`react-native-gesture-handler`、`react-native-safe-area-context` 和 `expo-haptics`；应用最外层套上 `GestureHandlerRootView` 和 `SafeAreaProvider`，用轻提示的话，在它们里面的最后放一个 `<Toaster />`。再在项目根目录建 `components.json`，已经有的只加 `registries`。不要运行 `shadcn init`，它不认 NativeWind 分开写的 `@import`，会报错：

   ```json
   {
     "style": "new-york",
     "tailwind": { "css": "src/global.css", "baseColor": "neutral" },
     "aliases": { "components": "@/components", "utils": "@/lib/utils" },
     "registries": {
       "@ui-mobile": {
         "url": "https://raw.githubusercontent.com/design-hatch/ui/main/r/mobile/{name}.json"
       }
     }
   }
   ```

   `css` 换成项目自己的全局 CSS。`@/` 要在 `tsconfig.json` 的 `paths` 里有对应，例如 `"@/*": ["./src/*"]`，组件就装到 `src/components/ui/`。

2. 安装，依赖的部件会自动带上：

   ```bash
   npx shadcn@4.24.1 add @ui-mobile/theme @ui-mobile/button
   ```

   用 pnpm 12 的话，安装可能以 `ERR_PNPM_IGNORED_BUILDS: @tailwindcss/oxide` 结尾。包已经装好了，它的安装脚本只在缺少现成的二进制文件时才有用。在 `pnpm-workspace.yaml` 里写明不运行，就不再报错：

   ```yaml
   allowBuilds:
     "@tailwindcss/oxide": false
   ```

3. 在全局 CSS 的最后引入 `ui-theme.css`，并把 `:root` 的 `font-size` 设为 16px。
4. 换成自己的品牌色，见[换肤](../theming.md)。
5. 项目有自己的 `Text`、`TextInput` 时，把装好的 `text.tsx` 改成转发，并保留 `allowFontScaling={false}`；有自己的震动封装时，`haptics.ts` 也可以改成转发。
6. 用左滑操作 `SwipeAction` 的话，在 `GestureHandlerRootView` 里的最前面放一个 `<PressCanceller />`。没有它，iOS 上刚打开应用时左滑一行，松手会同时打开这一行：

   ```tsx
   import { View } from "react-native";
   import { GestureDetector, useTapGesture } from "react-native-gesture-handler";

   /** 一个碰不到的空手势，一启动就在，手势库靠它才能在左滑开始后取消这一下点击 */
   function PressCanceller() {
     const tap = useTapGesture({});
     return (
       <GestureDetector gesture={tap}>
         <View collapsable={false} pointerEvents="none" style={{ position: "absolute" }} />
       </GestureDetector>
     );
   }
   ```

以后更新、再装别的组件，见[更新装好的组件](../updating.md)。

NativeWind 会把 `react-native` 换成自己包的一层，5.0.0-rc.1 的那一层少了 `AssetRegistry`，`expo-asset` 一用就报错，`expo-audio` 这类要读本地文件的库也跟着报错。用到它们时，在 `metro.config.ts` 里让 `expo-asset` 直接用原来的 `react-native`：

```ts
import { sep } from "node:path";
import { getDefaultConfig } from "expo/metro-config";
import { withNativewind } from "nativewind/metro";

// @ts-expect-error Expo 和 react-native 带的 Metro 类型版本不同，运行时是同一个对象
const config = withNativewind(getDefaultConfig(__dirname));
const nativewind = config.resolver?.resolveRequest;
const resolver = {
  ...config.resolver,
  resolveRequest: ((context, name, platform) =>
    name === "react-native" && context.originModulePath.includes(`${sep}expo-asset${sep}`)
      ? context.resolveRequest(context, name, platform)
      : (nativewind ?? context.resolveRequest)(context, name, platform)) as NonNullable<
    typeof nativewind
  >,
};

export default { ...config, resolver };
```

## 页面外壳

普通页面用 `Page`，顶部栏、滚动、操作栏、安全区、宽屏的边距和键盘都由它管，键盘弹出时正在填的那一项会滚出来。加载失败、空的这类整页状态放进 `StateArea`：

```bash
npx shadcn@4.24.1 add @ui-mobile/page @ui-mobile/state-area
```

```tsx
<Page
  bar={{ title: "意见反馈", onBack: router.back }}
  bottom={{ primary: { label: "提交", onPress: submit } }}
>
  <TextArea label="问题描述" value={detail} onChangeText={setDetail} />
  <TextField label="联系方式" value={contact} onChangeText={setContact} />
</Page>
```

不是必须用：封面铺到顶的、左右并排的、几页一起滑的自己拼，照 `apps/showcase-mobile/src/layouts/`。会一直加载的长列表用 `FlatList`；有悬浮标签栏的页面，最下面留出 `use-sides.ts` 里的 `TAB_BAR_SPACE`，再加上底部安全区。

## 导航和状态栏

用 `expo-router` 的项目，还有三个现成的文件，按需要装。组件不依赖它们，用别的导航库就不装前两个，照着写一份：

| 文件              | 用途                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| `use-leave-guard` | 离开前先问一声，或者正在提交时不让走。点返回、从左边缘右滑、按 Android 返回键都会拦下来，配合 `Dialog` 用          |
| `status-bar`      | 状态栏的字跟着明暗变；图铺到屏幕最上边的页面放一个 `PictureStatusBar`，换成白字。不要再用 `expo-status-bar` 的组件 |
| `use-scrolled`    | 内容滚过没有，传给 `TopBar` 的 `scrolled`。不依赖导航库                                                            |

```bash
npx shadcn@4.24.1 add @ui-mobile/use-leave-guard @ui-mobile/status-bar @ui-mobile/use-scrolled
```

最外层的导航这样配：

```tsx
<Stack
  screenOptions={{
    headerShown: false,
    statusBarStyle: useStatusBarStyle(),
    // iOS 26 起默认在哪里右滑都能返回，会抢走滑块、左滑操作的拖动，只认左边缘
    fullScreenGestureEnabled: false,
  }}
/>
```

页面怎么接这几个文件，照 `apps/showcase-mobile/src/app/sample/`。

图铺到最上边的页面不要一进来就打开弹层，等页面切完再打开：Android 的弹层在弹出那一刻抄走状态栏的字色，早了会抄到上一页的。

## 手指碰到就算的按钮

`Button` 和系统的按钮一样，松手才算。抢购、竞价这类差零点几秒就不一样的，外面包一层 `View`，用 `onTouchStart`。松手时按钮自己还会再算一次，要拦掉；读屏不经过触摸，只会走 `onPress`，所以 `onPress` 要留着：

```tsx
const touching = useRef(false);
const lift = () => {
  // 按钮的 onPress 在松手之后才来，晚一拍再放开
  setTimeout(() => {
    touching.current = false;
  });
};

<View
  onTouchStart={() => {
    touching.current = true;
    bid();
  }}
  onTouchEnd={lift}
  onTouchCancel={lift}
>
  <Button size="xl" label="我要" onPress={() => !touching.current && bid()} />
</View>;
```

## 宽屏和折叠屏

组件自己会居中、让开左右的安全区。页面里自己写的内容，左右边距用 `useSides`，不写死 16：

```tsx
import { useSides } from "@/components/ui/use-sides";

<ScrollView contentContainerStyle={{ paddingVertical: 16, ...useSides(16) }}>
```

列表和详情并排由项目自己做，照 `apps/showcase-mobile/src/` 里的 `sample-app/two-pane.tsx` 和 `pane.tsx`：每一栏用 `SafeAreaFrameContext` 和 `SafeAreaInsetsContext` 写明自己的宽和安全区，里面的组件就按这一栏排。
