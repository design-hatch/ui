import type { ComponentType } from "react";
import { extendTailwindMerge } from "tailwind-merge";

export { isComposing } from "@ui/base-web/composing";

/** 拼接类名，忽略空值。不做去重：传进组件的 className 只用来排布，例如 flex-1、w-60 */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

const own = (value: string) => value.startsWith("ui-");
const names = (...list: string[]) => list.map((name) => `ui-${name}`);

/**
 * 合并类名，冲突时后面的生效，认识主题里带 ui- 前缀的名字。只用来接外面传进来的 className、classNames。
 * 断点各算各的：组件里带断点的那一份，外面也要带同样的断点才换得掉
 */
export const mergeClasses = extendTailwindMerge<"ground">({
  extend: {
    theme: {
      color: [own],
      radius: [own],
      // 写全：text-ui-lg 是字号，text-ui-brand-text 是颜色，只看开头分不出来。字体和字重也一样
      text: names("2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"),
      font: names("sans", "number", "mono"),
      "font-weight": names("regular", "medium", "semibold", "bold"),
      shadow: names("sm", "md", "lg"),
      leading: [own],
      ease: [own],
    },
    classGroups: {
      ground: [{ ground: [own] }],
      duration: [{ duration: [own] }],
      h: [{ h: [own] }],
      "min-h": [{ "min-h": [own] }],
      "max-h": [{ "max-h": [own] }],
      w: [{ w: [own] }],
      "min-w": [{ "min-w": [own] }],
      "max-w": [{ "max-w": [own] }],
    },
  },
});

/** 图标组件，lucide-react 的图标可以直接传 */
export type IconComponent = ComponentType<{ size?: number | string; className?: string }>;

/** 键盘焦点，描在外面：实心的、有底色的控件用 */
export const focusOuter = "focus-visible:outline-2 focus-visible:outline-ui-border-focus";

/** 键盘焦点，描在里面：菜单项、图标按钮这类紧挨着别的东西的用 */
export const focusInner = cx(focusOuter, "focus-visible:-outline-offset-2");

/** 键盘焦点，描在品牌色的实底里面，隔 2：平常的焦点色和底是同一个蓝，看不见。菜单里当前的那一项用 */
export const focusOnBrand =
  "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ui-brand-on-solid";

/** 悬停和按下叠的一层，垫在文字下面、底色上面。只换这一层的颜色，底色不用另配悬停的 */
export const layer =
  "relative isolate after:absolute after:inset-0 after:-z-1 after:rounded-[inherit] after:transition-colors after:duration-ui-fast";

/** 配合 layer 用。菜单展开着时，打开它的按钮保持按下的样子 */
export const layerHover =
  "hover:after:bg-ui-bg-hover active:after:bg-ui-bg-pressed data-popup-open:after:bg-ui-bg-pressed";
