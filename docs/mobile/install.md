# 移动端：装进项目

组件库是包，不是源码：装 `@ui/mobile`，和它用的行为基础库 `@ui/base-native`。包里只有控件和容器，带内容的成品由项目用它们拼，见[拼自己的成品](#拼自己的成品)；有哪些组件见[组件清单](components.md)。

## 安装

已经在用 NativeWind 5 的项目，从第 3 步开始。

### 1. 建项目，装依赖

以 Expo 58 为例，其他版本按 `packages/mobile/package.json` 里 `peerDependencies` 的范围选。`react-native` 要 0.88.2 或更新：0.88.1 在 Android 15 以上，刚好放满的文字会少掉最后一个字。

```bash
npx create-expo-app@latest my-app --template blank-typescript@sdk-58
```

进到项目里，装运行时的依赖，再装生成样式用的：

```bash
npx expo install react-dom expo-router expo-constants expo-linking expo-haptics react-native-gesture-handler react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens react-native-svg
```

```bash
npm install --save-exact nativewind@5.0.0-rc.1 react-native-css@3.1.0-rc.1
```

```bash
npm install --save-exact --save-dev tailwindcss@4.1.12 @tailwindcss/postcss@4.1.12 lightningcss@1.30.1 postcss @types/node
```

`react-dom` 在手机上用不到，只是为了让 npm 装和 `react` 同一版：不写的话，`expo-router` 会带来更新的一版，后面两条以 `ERESOLVE` 失败。

NativeWind 5 还是预览版，上面几个写死的版本是一起测过的，不要单独升。

### 2. 配置 NativeWind

`postcss.config.json`：

```json
{ "plugins": { "@tailwindcss/postcss": {} } }
```

`metro.config.ts`（已有 `metro.config.js` 的话删掉它）：

```ts
import { getDefaultConfig } from "expo/metro-config";
import { withNativewind } from "nativewind/metro";

// @ts-ignore 有的装法里 Expo 和 react-native 带的 Metro 类型版本不同，运行时是同一个对象
export default withNativewind(getDefaultConfig(__dirname));
```

`nativewind-env.d.ts`，没有它，类型检查不认 `className`。模板的 `tsconfig.json` 没有 `include`，不用改；已经有 `include` 的，把它追加进去，不要只写它一个，不然别的文件都不检查了：

```ts
/// <reference types="expo/types" />
/// <reference types="react-native-css/types" />
```

用 `expo-router` 的话，`package.json` 的 `main` 写 `expo-router/entry`，`app.json` 里写好 `scheme`，`plugins` 加上 `expo-router`；页面放在 `src/app/`，删掉模板带的 `App.tsx` 和 `index.ts`。组件支持深色，`app.json` 的 `userInterfaceStyle` 写 `automatic` 才会跟着系统变。

### 3. 装组件库

包还没发布，先用本地打出的。在本仓库运行：

```bash
pnpm install
```

```bash
pnpm --silent pack:local base-native mobile
```

把 `node_modules/.cache/ui-packages/` 里的两个 `.tgz` 复制到项目的 `vendor/`，在项目的 `package.json` 里加依赖，再安装：

```json
{
  "dependencies": {
    "@ui/base-native": "file:vendor/ui-base-native-0.1.0.tgz",
    "@ui/mobile": "file:vendor/ui-mobile-0.1.0.tgz"
  }
}
```

基础库由应用安装，整个应用只能有一份，弹层才排同一个队；以后再装别的组件库，用的也是这一份。

npm 会提示 `@tailwindcss/oxide` 的安装脚本没有批准，不用管。用 pnpm 12 的话，安装可能以 `ERR_PNPM_IGNORED_BUILDS: @tailwindcss/oxide` 结尾。包已经装好了，它的安装脚本只在缺少现成的二进制文件时才有用。在 `pnpm-workspace.yaml` 里写明不运行，就不再报错：

```yaml
allowBuilds:
  "@tailwindcss/oxide": false
```

### 4. 引入主题

新建 `src/global.css`，主题写在 Tailwind 和 NativeWind 之后，并把 `:root` 的 `font-size` 设为 16px。组件用到的类名由 `theme.css` 自己指明扫描位置，不用另外配置：

```css
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css";
@import "nativewind/theme";
@import "@ui/mobile/theme.css";

:root {
  font-size: 16px;
}
```

换成自己的品牌色时，另建 `src/brand.css`，在 `theme.css` 的下一行引入。能改哪些、亮的品牌色要多改什么，见[换肤](../theming.md)：

```css
@import "./brand.css";
```

### 5. 最外层

`src/app/_layout.tsx` 引入 CSS，套上 `GestureHandlerRootView`；不用 `expo-router` 的，还要在里面套 `SafeAreaProvider`。用轻提示的话，最后放一个 `<Toaster />`：

```tsx
import "../global.css";
import { Toaster } from "@ui/mobile/toast";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
      <Toaster />
    </GestureHandlerRootView>
  );
}
```

### 6. 用组件

按包名引用，不带分类。键盘、震动这类不带外观的行为从基础库引用，例如 `@ui/base-native/keyboard`，有哪些见[行为规格](behavior.md)。`src/app/index.tsx`：

```tsx
import { Button } from "@ui/mobile/button";
import { Page } from "@ui/mobile/page";
import { toast } from "@ui/mobile/toast";
import { TopBar } from "@ui/mobile/top-bar";

export default function Home() {
  return (
    <Page header={<TopBar size="lg" title="首页" />}>
      <Button label="试一下" onPress={() => toast.success("装好了")} />
    </Page>
  );
}
```

编译并打开。改了依赖要重新编译，只改了 CSS 或主题用 `npx expo start --clear` 重启：

```bash
npx expo run:ios
```

```bash
npx expo run:android
```

每个组件有哪些参数，看编辑器里的提示：类型和中文说明都在包的 `.d.ts` 里，例如 `node_modules/@ui/mobile/dist/list/swipe-action.d.ts`。用法的例子在本仓库的 `apps/showcase-mobile/src/demos/`，一个组件一个文件。

## 按需要接上的

### 左滑操作

用 `SwipeAction` 的话，在 `GestureHandlerRootView` 里的最前面放一个 `<PressCanceller />`。没有它，iOS 上刚打开应用时左滑一行，松手会同时打开这一行：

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

### 自己的震动

项目有自己的震动封装时，在应用入口登记一次，组件库都交给它：

```tsx
import { setHaptics } from "@ui/base-native/haptics";

setHaptics((moment) => vibrate(moment));
```

震动有哪几种时机见[行为规格](behavior.md#震动)。

### 读取本地文件的库

NativeWind 会把 `react-native` 换成自己包的一层，5.0.0-rc.1 的那一层少了 `AssetRegistry`，`expo-asset` 一用就报 `Cannot read property 'getAssetByID' of undefined`，`expo-audio` 这类要读本地文件的库也跟着报错。用到它们时，在 `metro.config.ts` 里让 `expo-asset` 直接用原来的 `react-native`：

```ts
import { sep } from "node:path";
import { getDefaultConfig } from "expo/metro-config";
import { withNativewind } from "nativewind/metro";

// @ts-ignore 有的装法里 Expo 和 react-native 带的 Metro 类型版本不同，运行时是同一个对象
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

自定义字体也受这个影响：没有这样配时，`expo-font` 的 `useFonts` 会报错，把字体文件直接放进原生工程就不用它。

## 改成自己的样子

包里的文件改不了，从上往下选，前一种够用就不用后一种：

| 要改什么                   | 怎么改                                         |
| -------------------------- | ---------------------------------------------- |
| 整个应用的颜色、高度、字体 | 覆盖变量，见[换肤](../theming.md)              |
| 组件里放什么               | 用插槽传入，例如 `leading`、`trailing`         |
| 某一处的局部样式           | 传 `className`、`classNames`                   |
| 结构或交互和组件库差别大   | 在应用里写自己的组件，用基础库和组件库的零件拼 |

`classNames` 有哪些部位、哪些零件能引用，见[约定](conventions.md#从外面定制)。最后一种由应用自己维护，组件库升级不会覆盖它，它用到的零件照常跟着升级。组件库里没有品牌标志，也这样写自己的。

## 拼自己的成品

包里只有两种东西：按钮、输入框、标签这样的控件，和列表行、卡片、顶部栏、弹层这样的容器，容器里放什么由应用定。带头像的列表项、图文卡片、上传、消息气泡这类带内容的成品不在包里，在项目自己的 `src/components/` 里用它们拼。例如带头像的一行：

```tsx
import { Avatar } from "@ui/mobile/avatar";
import { Badge } from "@ui/mobile/badge";
import { ListRow, type ListRowProps } from "@ui/mobile/list";
import { Text } from "@ui/mobile/text";

type ContactRowProps = Pick<ListRowProps, "trailing" | "disabled" | "onPress"> & {
  name: string;
  note: string;
  /** 没读的条数，0 不显示 */
  unread?: number;
};

export function ContactRow({ name, note, unread = 0, ...row }: ContactRowProps) {
  return (
    <ListRow {...row} tall leading={<Avatar name={name} badge={<Badge count={unread} />} />}>
      <Text tone="primary" numberOfLines={1} className="text-ui-lg">
        {name}
      </Text>
      <Text tone="tertiary" numberOfLines={1} className="text-ui-sm">
        {note}
      </Text>
    </ListRow>
  );
}
```

放进列表分组时写 `<ListGroup divider={68}>`，分割线才和文字对齐：左边的 16，加 40 的头像，再加 12 的间隔。

- **现成的可以抄**：本仓库的 `apps/showcase-mobile/src/components/` 里有三十多个这样拼出来的，清单见[组件清单](components.md#不在组件库里的成品)，在展示应用的“组合”入口和组件的示例里能看。它们只引用包里对外的东西：把文件复制到项目的 `src/components/`，同目录里它引用的文件一起复制，之后归项目自己改。
- **不用一处处传开关**：容器会把底色、按下、禁用告诉里面的东西。放进卡片和弹层的输入框自己换成凹陷底色；禁用的行、卡片、表单项里，按钮、开关这些跟着禁用。自己写的文字用 `Text` 的 `tone`，禁用时变淡，按下时最浅的一级加深。头像、图片、标签只是标注，不跟着变淡，要变就读 `useDisabled()` 自己处理。
- **自己写的容器也能告诉里面**：底色和页面不一样的一块，或者整块禁用的一组，用 `Environment` 包住，规则见[约定](conventions.md#放在一起)：

  ```tsx
  import { Environment } from "@ui/mobile/environment";

  <View className="rounded-ui-lg bg-ui-bg-surface p-4">
    <Environment surface="surface" disabled={locked}>
      {children}
    </Environment>
  </View>;
  ```

- **拼不出来是组件库的缺口**：容器少一个放东西的位置，或者控件少一个参数，补在组件库里，不把成品放进去，标准见[什么能进组件库](../structure.md#什么能进组件库)。

## 页面外壳

普通页面用 `Page`：上面固定一块、中间滚动、下面固定一块，滚动、安全区、宽屏的边距和键盘都由它管，键盘弹出时正在填的那一项会滚出来。上下两块自己放，一般是 `TopBar` 和 `BottomBar`，里面的返回、按钮也是自己放的；内容滚没滚过、下面还有没有内容，页面会告诉它们，不用传 `scrolled`、`covering`。加载失败、空的这类整页状态放进 `state-area` 的 `StateArea`：

```tsx
import { BottomBar } from "@ui/mobile/bottom-bar";
import { Button } from "@ui/mobile/button";
import { Page } from "@ui/mobile/page";
import { TextArea } from "@ui/mobile/text-area";
import { TextField } from "@ui/mobile/text-field";
import { TopBar, TopBarBack } from "@ui/mobile/top-bar";

<Page
  header={<TopBar title="意见反馈" leading={<TopBarBack onPress={router.back} />} />}
  footer={
    <BottomBar>
      <Button size="xl" label="提交" onPress={submit} />
    </BottomBar>
  }
>
  <TextArea label="问题描述" value={detail} onChangeText={setDetail} />
  <TextField label="联系方式" value={contact} onChangeText={setContact} />
</Page>;
```

最前面放 `LargeTitle` 的页面，给 `Page` 传 `scrolledAfter={32}`，顶部栏传 `titleOnScroll`，大标题滚走了栏里的标题才出现。几个页面的栏长得一样时，在项目的 `components/` 里包一层自己的，照本仓库的 `apps/showcase-mobile/src/components/`。

不是必须用：封面铺到顶的、左右并排的、几页一起滑的自己拼，照本仓库的 `apps/showcase-mobile/src/layouts/`；它们没有 `Page` 铺好的底色，要自己写 `bg-ui-bg-page`。会一直加载的长列表用 `FlatList`；有悬浮标签栏的页面，最下面留出 `use-sides.ts` 里的 `TAB_BAR_SPACE`，再加上底部安全区。

## 导航和状态栏

用 `expo-router` 的项目，还有两个现成的文件，按需要引用。组件不依赖它们，用别的导航库就不引用（`expo-router` 是可选的依赖），照着写一份：

| 文件              | 用途                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| `use-leave-guard` | 离开前先问一声，或者正在提交时不让走。点返回、从左边缘右滑、按 Android 返回键都会拦下来，配合 `Dialog` 用          |
| `status-bar`      | 状态栏的字跟着明暗变；图铺到屏幕最上边的页面放一个 `PictureStatusBar`，换成白字。不要再用 `expo-status-bar` 的组件 |

内容滚过没有，用 `@ui/mobile/use-scrolled` 的 `useScrolled`，传给 `TopBar` 的 `scrolled`，不依赖导航库。

最外层的导航在 `src/app/_layout.tsx` 里这样配：

```tsx
import { useStatusBarStyle } from "@ui/mobile/status-bar";

<Stack
  screenOptions={{
    headerShown: false,
    statusBarStyle: useStatusBarStyle(),
    // iOS 26 起默认在哪里右滑都能返回，会抢走滑块、左滑操作的拖动，只认左边缘
    fullScreenGestureEnabled: false,
  }}
/>;
```

标签页由导航库管的，用 `OverlayScope` 包住每一页，换页时先收起旧页面开着的弹层、抽屉。不包的话，程序自己换页时，iOS 上旧的会盖着新页面，新页面的弹层也出不来：

```tsx
import { OverlayScope } from "@ui/base-native/overlay";
import { useIsFocused } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import type { ReactNode } from "react";

function TabScope({ children }: { children: ReactNode }) {
  return <OverlayScope active={useIsFocused()}>{children}</OverlayScope>;
}

<Tabs screenLayout={({ children }) => <TabScope>{children}</TabScope>} />;
```

在标签页上面打开别的页面时也会收起。回来时，`visible` 还是真的会再出现，不想要就在换页时一起关掉。

离开提醒这样接。正在提交时传 `block`，返回按钮也要同时变灰：

```tsx
import { Button } from "@ui/mobile/button";
import { Dialog } from "@ui/mobile/dialog";
import { useLeaveGuard } from "@ui/mobile/use-leave-guard";

const guard = useLeaveGuard(submitting ? "block" : changed ? "ask" : "allow");

<Dialog
  visible={guard.asking}
  title="离开这个页面？"
  message="已经填写的内容不会保存。"
  // Android 返回键：不传就不响应
  onRequestClose={guard.stay}
  actions={
    <>
      <Button variant="secondary" label="离开" onPress={guard.leave} />
      <Button label="继续编辑" onPress={guard.stay} />
    </>
  }
/>;
```

图铺到最上边的页面放一个 `<PictureStatusBar onPicture={!scrolled} />`。更多接法照本仓库的 `apps/showcase-mobile/src/app/sample/`。

图铺到最上边的页面不要一进来就打开弹层，等页面切完再打开：Android 的弹层在弹出那一刻抄走状态栏的字色，早了会抄到上一页的。

## 手指碰到就算的按钮

`Button` 和系统的按钮一样，松手才算。抢购、竞价这类差零点几秒就不一样的，外面包一层 `View`，用 `onTouchStart`。松手时按钮自己还会再算一次，要拦掉：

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

组件自己会居中、让开左右的安全区。页面里自己写的内容，左右边距用 `useSides`，不写死 16，底色也要自己给：

```tsx
import { useSides } from "@ui/mobile/use-sides";

<ScrollView
  className="flex-1 bg-ui-bg-page"
  contentContainerStyle={{ paddingVertical: 16, ...useSides(16) }}
>
```

列表和详情并排由项目自己做，照 `apps/showcase-mobile/src/` 里的 `sample-app/two-pane.tsx` 和 `pane.tsx`：每一栏用 `SafeAreaFrameContext` 和 `SafeAreaInsetsContext` 写明自己的宽和安全区，里面的组件就按这一栏排。

## 升级

换掉版本号重新安装。基础库和组件库各有各的版本，组件库要求的基础库版本写在它的 `peerDependencies` 里，两个一起升。怎样算不兼容见[开发](../development.md#版本怎么算)。

包名和参数在 2027-01-01 改过，版本号还是 0.1.0。从那以前打的本地包升上来：

- 包名由 `@ui/mobile-soft` 改成 `@ui/mobile`，引用和 `package.json` 里的依赖一起换；类名和变量的前缀由 `soft-` 改成 `ui-`，例如 `bg-soft-bg-page` 换成 `bg-ui-bg-page`，`--soft-palette-brand-600` 换成 `--ui-palette-brand-600`。漏掉的类名不会报错，只是没有样式，换完全局搜一遍 `soft-`。
- 旧参数照[下一节](#从装源码的旧版本换过来)第 5 步的表改，类型检查会一处处报出来；包里没有了的组件照第 6 步复制到项目里。
- 读屏的参数（`accessibilityLabel` 这类）都去掉了，传着的删掉：移动端不做读屏，见[约定](conventions.md#不做读屏)。
- 自己用 `useTextInput` 拼输入框的：换成 `@ui/base-native/text-input` 的 `Input`，和系统的 `TextInput` 属性一样；要点框里任何地方都能输入，改用 `@ui/mobile/text` 的 `TextInput`，外面包 `@ui/mobile/field` 的 `InputGroup`，见[行为规格](behavior.md#输入框的框)。正在输入时给 `onFocusChange` 传一个 state 的 setter；标签什么时候给提示文字让位由自己算，`isLabelCollapsed` 不再对外。`useSearchField`、`useStepper`、`useOtpField` 没有了，用组件库的 `SearchField`、`Stepper`、`OtpField`。
- 直接用过基础库别的入口的：组件自己的逻辑都移进了组件库，基础库只剩[这些](behavior.md#入口)。去掉的换成下表右边的，类型检查会报出来：

  | 原来从 `@ui/base-native` 引用                                                  | 换成                                                                                                        |
  | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
  | `packed-pressable` 的 `usePackedPressable`                                     | `pressable` 的 `usePressable({ packed: true })`                                                             |
  | `sheet-list` 的 `useSheetList`                                                 | 从 `sheet-drag` 引用                                                                                        |
  | `kept` 的 `useKept`                                                            | 从 `motion` 引用                                                                                            |
  | `follow` 的 `useFollow({ motion, to })`                                        | `@ui/mobile/motion` 的 `useMovingValue(to)`；自己调用 `createMotion` 的，用它返回的                         |
  | `pressable` 的 `usePressable({ row: true })`                                   | `usePressable({ cancelOnSwipe: true })`                                                                     |
  | `sheet-drag` 返回的 `dragged`，`useSheetList` 返回的 `offset`                  | `dragOffset`、`scrollOffset`                                                                                |
  | `text-input` 的 `InputBox`                                                     | `@ui/mobile/field` 的 `InputGroup`，里面放 `@ui/mobile/text` 的 `TextInput`，不放基础库的 `Input`           |
  | `switch` 的 `useSwitch`                                                        | `Switch`；自己画的用 `useToggle` 加 `usePressable`                                                          |
  | `progress` 的 `useProgress`                                                    | `@ui/mobile/use-progress`，不用传 `motion`                                                                  |
  | `environment`                                                                  | `@ui/mobile/environment`                                                                                    |
  | `toast`                                                                        | `@ui/mobile/toast`                                                                                          |
  | `sides` 的 `contentSides`                                                      | `@ui/mobile/use-sides` 的 `useSides`                                                                        |
  | `scrolled` 的 `useScrolled`                                                    | `@ui/mobile/use-scrolled`                                                                                   |
  | `date`                                                                         | `@ui/mobile/date`                                                                                           |
  | `text` 的 `Text`                                                               | `@ui/mobile/text`                                                                                           |
  | `collapse` 的 `Collapse`                                                       | `@ui/mobile/collapse`，不用传 `motion`                                                                      |
  | `crossfade`、`delayed`、`swap-layer`                                           | 复制到项目里：前两个在 `packages/mobile/src/parts/`，`swap-layer` 在 `apps/showcase-mobile/src/components/` |
  | `file-size` 的 `formatSize`                                                    | 复制到项目里，在 `apps/showcase-mobile/src/components/file-size.ts`                                         |
  | `calendar`、`slider`、`picker`、`swipe-row`、`pull-refresh` 这些给一个组件用的 | 组件库里对应的组件。要自己另做一个的，把 `packages/mobile/src/parts/` 里的那几个文件复制到项目里改          |

- `setTextComponents` 去掉了，登记的那一行删掉，组件库的文字和输入框固定用系统的；换字体用[换肤](../theming.md)里的变量。基础库 `text` 里的 `TextInput` 换成 `text-input` 的 `Input`，组件库的仍在 `@ui/mobile/text`，它的 `autoFocus` 在浮层里也能弹出键盘，不用再自己接 `useAutoFocus`。
- 有一处类型检查报不出来：禁用的行、卡片、表单项和输入框里，带 `disabled` 的控件现在跟着禁用。原来“行禁用了、里面的按钮还能点”的地方，去掉行的 `disabled`，里面的各自传。

现在用的是本地包，版本号没变、内容变了时，直接重装换不上新的：锁文件里记着旧包的校验值，npm 不报错，装着的还是旧内容。删掉 `node_modules/@ui` 和锁文件里的这几项再装，用 pnpm 的还要删掉 `node_modules/.modules.yaml`。升级后用 `npx expo start --clear` 重启，主题才会更新。

## 从装源码的旧版本换过来

移动端以前是把源码装进 `src/components/ui/`，那个安装地址已经去掉。装好的源码照常能用，只是不能再更新。换成包：

1. 先查改过哪些装进来的文件：改动要换成上面“改成自己的样子”里的做法。
2. 照[安装](#安装)的第 3、4 步装上包、换掉主题。
3. 把 `@/components/ui/` 的引用改成 `@ui/mobile/`，再删掉装进来的源码和 `components.json` 里移动端的登记。下面几个换了地方：

   | 以前                                             | 现在                                                                                                                           |
   | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
   | `haptics`、`keyboard`                            | `@ui/base-native/` 里同名的文件                                                                                                |
   | `date`                                           | `@ui/mobile/date`                                                                                                              |
   | `upload-file-item` 的 `formatSize`               | 和 `UploadFileItem` 一样不在包里，见下面第 6 步                                                                                |
   | `field` 的 `FieldRef`                            | `@ui/mobile/text-field`；`field` 对外的是拼表单项的零件，自己拼输入框用里面的 `InputGroup` 加 `@ui/mobile/text` 的 `TextInput` |
   | `bottom-sheet` 的 `MapSheet`、后来的 `map-sheet` | `@ui/mobile/snap-sheet` 的 `SnapSheet`，参数没变                                                                               |
   | `brand-logo`                                     | 没有了，把项目自己的那一份移到应用里                                                                                           |

4. 自己写的类名和变量前缀还是 `ui-`，不用改。
5. 运行类型检查，按报错改掉旧参数：

   | 组件                            | 以前                                                  | 现在                                                                                                                                              |
   | ------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `TextField`                     | `areaCode`                                            | `leading`，放应用自己拼的区号按钮                                                                                                                 |
   | `ListItem`                      | `avatar`、`image`、`leading`                          | 用 `ListRow` 拼，头像、图片放进它的 `leading`                                                                                                     |
   | `ListItem`                      | `unread`                                              | 用 `ListRow` 拼                                                                                                                                   |
   | `ListGroup`                     | `divider="inset-avatar"` 这类名字                     | 数值，前面的东西多宽就缩多少：图标 50，头像 68                                                                                                    |
   | `TopBar`                        | `variant`、`onBack`、`actions`、`search`              | `leading`、`title`、`trailing`、`footer` 四个插槽，自己放内容                                                                                     |
   | `BottomBar`                     | `primary`、`secondary`、`items`                       | `children`，放 `Button`、`BottomBarItem`                                                                                                          |
   | `Card`                          | `image`、`title`、`tag`、`meta`、`action`             | `header`、`children`、`footer`、`actions` 四个插槽                                                                                                |
   | `Dialog`                        | `primary`、`secondary`、`danger`                      | `actions`，放 `Button`                                                                                                                            |
   | `Page`                          | `bar`、`bottom`                                       | `header`、`footer`，放 `TopBar`、`BottomBar`                                                                                                      |
   | `Drawer`                        | `user`                                                | `header`                                                                                                                                          |
   | `Overlay`                       | `dim`                                                 | 去掉                                                                                                                                              |
   | `IconButton`                    | `dot`                                                 | `badge`，放 `Badge`                                                                                                                               |
   | `Avatar`                        | `online`                                              | `badge`，放 `<Badge tone="success" />`；放右下角加 `badgePosition="bottom"`                                                                       |
   | `TabBar` 的每一项               | `unread`                                              | `badge`，放 `<Badge count={3} />` 或 `<Badge />`                                                                                                  |
   | `TextField`                     | `action`                                              | `trailing`，放 `TextButton`；倒数时换成一行 `Text`                                                                                                |
   | `SectionHeader`                 | `action`                                              | `trailing`，放 `<TextButton tone="secondary" weight="regular" />`（要箭头加 `trailingIcon`）或 `sm` 的 `IconButton`                               |
   | `Banner`                        | `action`                                              | `actions`，放 `<TextButton tone={和横幅一样} weight="semibold" />`                                                                                |
   | `BottomSheet`                   | `primary`、`secondary`、`action`                      | `actions` 放 `Button`（次要的在前）；标题右边的放 `trailing`，例如 `<TextButton size="lg" className="min-h-ui-control-lg justify-center px-3" />` |
   | `ActionSheet`                   | `items`，内置的“取消”                                 | `children` 放 `ActionSheetItem`；`footer` 放“取消”的 `Button`                                                                                     |
   | `PageState`                     | `type`、`primary`、`secondary`                        | `icon`、`tone`；`actions` 放 `Button`，次要的用 `ghost`                                                                                           |
   | `Skeleton`                      | `type`                                                | 用 `SkeletonGroup`、`SkeletonBlock` 自己排，或复制展示应用的 `skeletons.tsx`                                                                      |
   | `Stat`                          | `trend`、`change`、`tone`                             | `footer`，放自己的一行，见 `stat-change.tsx`                                                                                                      |
   | `TimelineItem`                  | `title`、`description`、`time`、`state`               | `children`、`variant`、`leading`，见 `timeline-entry.tsx`                                                                                         |
   | `DescriptionItem`               | `tone`、`layout="total"`、`action`                    | `classNames`；`onPress` 和 `icon`                                                                                                                 |
   | `Carousel`                      | `items`                                               | `children`，每个孩子一页，见 `picture-slide.tsx`                                                                                                  |
   | `Rating` 旁边的 `RatingSummary` | 整个组件                                              | 复制展示应用的 `rating-summary.tsx`                                                                                                               |
   | `Drawer`                        | `items`、`footer` 的数组                              | `children`、`footer` 放 `OptionRow`，见 `drawer-entry.tsx`；点了要收起的自己调 `onClose`                                                          |
   | `FilterDropdown`                | `FilterOption`、`FilterGroup`、`primary`、`secondary` | `children` 放 `OptionRow` 或几组 `Chip`，按钮放 `footer`                                                                                          |

6. 包里没有了的组件，从展示应用复制到项目自己的 `components/`：名字说的是内容的 23 个（第三方登录按钮和标志、支付方式标志、三种上传、快选日期、宫格入口、图文列表项和图文卡片，以及权限、对话、评论、扫码、地图那些）都移到了 `apps/showcase-mobile/src/components/`，清单见[组件清单](components.md#不在组件库里的成品)。它们只引用包里对外的东西，复制过去改引用路径就能用，之后归项目自己改。

这几种写法照 `apps/showcase-mobile/src/` 里的示例和页面。
