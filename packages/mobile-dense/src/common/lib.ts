import { useUnstableNativeVariable } from "nativewind";
import type { ComponentType } from "react";
import { extendTailwindMerge } from "tailwind-merge";

/** 拼接类名，忽略空值，不去重。组件内部用；接外面传来的类名用 mergeClasses */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

const own = (value: string) => value.startsWith("dense-");

/** 合并类名，写在后面的生效，认识 dense- 开头的类名。只在接外面传来的 className、classNames 时用 */
export const mergeClasses = extendTailwindMerge<"font-pair">({
  extend: {
    theme: {
      color: [own],
      radius: [own],
      // 写全：text-dense-lg 是字号，text-dense-brand-text 是颜色，只看开头分不出来
      text: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"].map(
        (size) => `dense-${size}`,
      ),
      shadow: ["sm", "md", "lg"].map((size) => `dense-${size}`),
    },
    classGroups: {
      "font-pair": [
        { font: ["regular", "medium", "semibold", "bold"].map((weight) => `dense-${weight}`) },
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
const useNativeVariable = useUnstableNativeVariable as unknown as (name: string) => unknown;

/** 取当前明暗下的色值，给 SVG、占位文字这类不能写类名的地方用，例如 useColor("brand-text") */
export function useColor(token: string): string {
  const value = useNativeVariable(`--color-dense-${token}`);
  return typeof value === "string" ? value : "transparent";
}

/** 取高度变量，用来算点按区域。项目没有覆盖这个变量时读不到，用 fallback，要和设计里的数值一致 */
export function useHeight(token: string, fallback: number): number {
  const value = useNativeVariable(`--height-dense-${token}`);
  return typeof value === "number" ? value : fallback;
}

/** 图标组件，lucide-react-native 的图标可以直接传 */
export type IconComponent = ComponentType<{ size?: number; color?: string }>;
