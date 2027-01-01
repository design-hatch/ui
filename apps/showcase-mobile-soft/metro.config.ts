import { getDefaultConfig } from "expo/metro-config";
import { withNativewind } from "nativewind/metro";

/** 默认会把只声明一次的变量写成固定值，示例应用就没法边用边换品牌色，见 src/sample-app/brand.tsx */
const exclude = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map(
  (step): `--${string}` => `--soft-palette-brand-${step}`,
);

// Expo 自带 Metro 0.88 的类型，NativeWind 按 react-native 带的 0.87 写，两边对不上；运行时是同一个对象。
// @ts-expect-error 两边的类型对齐以后这一行会报“用不上”，届时连同上面的说明一起删掉
export default withNativewind(getDefaultConfig(__dirname), { inlineVariables: { exclude } });
