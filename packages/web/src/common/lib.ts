import { extendTailwindMerge } from "tailwind-merge";

export { isComposing } from "@ui/base-web/composing";

type ClassName = string | false | null | undefined;

/** 拼接类名，忽略空值。不管冲突，所以只拼自己写的，外面传进来的用 mergeClasses 接 */
export function cx(...names: ClassName[]): string {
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

/** 页面内容的宽度：手机左右各留 16，平板各留 32，桌面最宽 --width-ui-page（1200）并居中。顶部导航、页脚和页面里的区块都用它，左右才对得齐 */
export const pageWidth =
  "mx-auto w-full max-w-[calc(var(--width-ui-page)+4rem)] px-4 ui-tablet:px-8";

/** 键盘焦点，描在边缘：卡片、输入框用 */
export const focusEdge = "focus-visible:outline-2 focus-visible:outline-(--ui-ground-focus)";

/** 键盘焦点，离开控件 2：按钮、链接这类单独放的用 */
export const focusRing = cx(focusEdge, "focus-visible:outline-offset-2");

/** 键盘焦点，描在里面：菜单项这类紧挨着别的东西的用 */
export const focusInner = cx(focusEdge, "focus-visible:-outline-offset-2");

/** 悬停和按下叠的一层，垫在文字下面、底色上面。只换这一层的颜色，底色不用另配悬停的 */
export const layer =
  "relative isolate after:absolute after:inset-0 after:-z-1 after:rounded-[inherit] after:transition-colors after:duration-ui-fast";

/** 配合 layer 用 */
export const layerHover = "hover:after:bg-ui-bg-hover active:after:bg-ui-bg-pressed";

/**
 * 放在 `<fieldset disabled>` 里的按钮、链接：浏览器已经让按钮点不动，样子要自己换成禁用的。
 * 没有底色的只用 lockedText，有底色的两个一起用
 */
export const lockedText =
  "in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:text-ui-text-disabled";
export const lockedFill =
  "in-[fieldset:disabled]:bg-ui-bg-disabled in-[fieldset:disabled]:shadow-none";
