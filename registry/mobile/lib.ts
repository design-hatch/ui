import { useUnstableNativeVariable } from "nativewind";
import type { ComponentType } from "react";
import { useWindowDimensions } from "react-native";

/** 拼接类名，忽略空值。不做去重：传进组件的 className 只用来排布，例如 flex-1、mt-4 */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

/** 类型声明按网页端写成无参函数，原生端实际接收变量名 */
const useNativeVariable = useUnstableNativeVariable as unknown as (
  name: string,
) => string | undefined;

/** 取当前明暗下的色值，给 SVG、占位文字这类不能写类名的地方用，例如 useColor("brand-text") */
export function useColor(token: string): string {
  return useNativeVariable(`--color-ui-${token}`) ?? "transparent";
}

/** 系统文字调到“特大”：iOS 辅助功能里的 5 档从 1.65 倍起，Android 是 180% 和 200% */
export function isHugeText(fontScale: number): boolean {
  return fontScale > 1.55;
}

export function useTextSize() {
  const { fontScale } = useWindowDimensions();
  return { fontScale, huge: isHugeText(fontScale), enlarged: fontScale > 1 };
}

/** 图标组件，lucide-react-native 的图标可以直接传 */
export type IconComponent = ComponentType<{ size?: number; color?: string }>;
