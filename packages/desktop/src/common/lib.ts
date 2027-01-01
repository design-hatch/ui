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
      shadow: names("sm", "md", "lg", "floating"),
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

/** 看不看得见。checkVisibility 要 Safari 17.4，旧一点的 macOS 上没有，改看占不占地方 */
export const isVisible = (element: Element): boolean =>
  typeof element.checkVisibility === "function"
    ? element.checkVisibility({ visibilityProperty: true })
    : element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible";

/** 键盘焦点，描在外面、隔 2：有底色的控件用 */
export const focusOuter =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-border-focus";

/** 键盘焦点，紧贴着外边：卡片用 */
export const focusEdge = "focus-visible:outline-2 focus-visible:outline-ui-border-focus";

/** 键盘焦点，描在里面：列表行、菜单项、标签这类紧挨着别的东西的用 */
export const focusInner = cx(focusEdge, "focus-visible:-outline-offset-2");

/** 悬停和按下叠的一层，垫在文字下面、底色上面。只换这一层的颜色，底色不用另配悬停的 */
export const layer =
  "relative isolate after:absolute after:inset-0 after:-z-1 after:rounded-[inherit] after:transition-colors after:duration-ui-fast";

/** 配合 layer 用。菜单展开着时，打开它的按钮保持按下的样子 */
export const layerHover =
  "hover:after:bg-ui-bg-hover active:after:bg-ui-bg-pressed data-popup-open:after:bg-ui-bg-pressed";

// 选中分两种：“我在哪里”是实心的，“我选了什么”是浅底的。窗口失去焦点时都变灰。
// 在 JS 里选类名，不写 data-selected:bg-…：它优先级更高，窗口失去焦点时不会变灰。

/**
 * 放进 `<fieldset disabled>` 里的按钮：浏览器已经让它点不动，样子要自己变灰。
 * 没有底色的只用 lockedText，有底色的两个一起用
 */
export const lockedText =
  "in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:text-ui-text-disabled";
export const lockedFill =
  "in-[fieldset:disabled]:bg-ui-bg-disabled in-[fieldset:disabled]:shadow-none";

/** 选中的位置：侧边栏、文件树、大纲 */
export const placeSelected =
  "bg-ui-brand-solid text-ui-brand-on-solid in-data-window-inactive:bg-ui-bg-sunken in-data-window-inactive:text-ui-text-primary";

/** 选中的位置里的图标，和 placeSelected 一起用 */
export const placeSelectedIcon =
  "text-ui-brand-on-solid in-data-window-inactive:text-ui-text-secondary";

/** 选中的内容：表格行、列表项、文件。同一个元素上另写 data-picked */
export const contentSelected = "bg-ui-brand-muted in-data-window-inactive:bg-ui-bg-sunken";

/** 选中的内容里的图标，和 contentSelected 一起用 */
export const contentSelectedIcon =
  "text-ui-brand-text in-data-window-inactive:text-ui-text-secondary";

/** 选中的行里，头像、有颜色的标签换白底，不然和行的底色混在一起。窗口失去焦点时换回来 */
export const onPicked = "not-in-data-window-inactive:in-data-picked:bg-ui-bg-surface";

/**
 * 能拖动窗口的地方，元素上另写 data-tauri-drag-region="deep"。
 * 这块地方收不到任何鼠标事件：菜单、浮层开着时临时关掉，点标题栏才能把它们收起来
 */
export const dragArea =
  "[app-region:drag] in-[[data-window]:has([data-floating][data-open])]:[app-region:no-drag]";

/** 拖动区里能点的东西，还有会盖到标题栏上的弹层 */
export const noDrag = "[app-region:no-drag]";

/** 自己滚动、套不进滚动条组件的：多行文本、代码 */
export const thinScroll =
  "[scrollbar-width:thin] [scrollbar-color:var(--color-ui-text-disabled)_transparent]";
