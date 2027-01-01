import { useUnstableNativeVariable } from "nativewind";
import type { ComponentType } from "react";
import { extendTailwindMerge } from "tailwind-merge";

/** 拼接类名，忽略空值。不做去重，组件内部用；接外面传来的类名用 mergeClasses */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

const own = (value: string) => value.startsWith("soft-");

/**
 * 合并类名，冲突时后面的生效，认识带 soft- 前缀的颜色、圆角、字号、字重、高度和影子。
 * 只用来接外面传进来的 className、classNames
 */
export const mergeClasses = extendTailwindMerge<"font-pair">({
  extend: {
    theme: {
      color: [own],
      radius: [own],
      // 写全：text-soft-lg 是字号，text-soft-brand-text 是颜色，只看开头分不出来
      text: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"].map(
        (size) => `soft-${size}`,
      ),
      shadow: ["sm", "md", "lg"].map((size) => `soft-${size}`),
    },
    classGroups: {
      "font-pair": [
        { font: ["regular", "medium", "semibold", "bold"].map((weight) => `soft-${weight}`) },
      ],
      h: [{ h: [own] }],
      "min-h": [{ "min-h": [own] }],
      "max-h": [{ "max-h": [own] }],
    },
    conflictingClassGroups: {
      "font-pair": ["font-weight", "font-family"],
      "font-weight": ["font-pair"],
      "font-family": ["font-pair"],
    },
  },
});

/** 类型声明按网页端写成无参函数，原生端实际接收变量名 */
const useNativeVariable = useUnstableNativeVariable as unknown as (
  name: string,
) => string | undefined;

/** 取当前明暗下的色值，给 SVG、占位文字这类不能写类名的地方用，例如 useColor("brand-text") */
export function useColor(token: string): string {
  return useNativeVariable(`--color-soft-${token}`) ?? "transparent";
}

/** 图标组件，lucide-react-native 的图标可以直接传 */
export type IconComponent = ComponentType<{
  /** 图标的边长 */
  size?: number;
  /** 图标的颜色，写色值 */
  color?: string;
}>;
