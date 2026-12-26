import type { KeyboardEvent } from "react";

type ClassName = string | false | null | undefined;

/** 拼接类名，忽略空值。不做去重：传进组件的 className 只用来排布，例如 flex-1、w-60 */
export function cx(...names: ClassName[]): string {
  return names.filter(Boolean).join(" ");
}

/** 页面内容的宽度：手机左右各留 16，平板各留 32，桌面最宽 1200 并居中。顶部导航、页脚和页面里的区块都用它，左右才对得齐 */
export const pageWidth = "mx-auto w-full max-w-[79rem] px-4 ui-tablet:px-8";

/** 键盘焦点，描在边缘：卡片、输入框用 */
export const focusEdge = "focus-visible:outline-2 focus-visible:outline-ui-border-focus";

/** 键盘焦点，离开控件 2：按钮、链接这类单独放的用 */
export const focusRing = cx(focusEdge, "focus-visible:outline-offset-2");

/** 键盘焦点，描在里面：菜单项这类紧挨着别的东西的用 */
export const focusInner = cx(focusEdge, "focus-visible:-outline-offset-2");

/** 悬停和按下叠的一层，垫在文字下面、底色上面。只换这一层的颜色，底色不用另配悬停的 */
export const layer =
  "relative isolate after:absolute after:inset-0 after:-z-1 after:rounded-[inherit] after:transition-colors after:duration-ui-fast";

/** 配合 layer 用 */
export const layerHover = "hover:after:bg-ui-bg-hover active:after:bg-ui-bg-pressed";

/** 这次按键归输入法：拼音还没选完，回车和 Esc 不能当成提交、清空。Safari 选完才发按键，只能看 229 */
export const isComposing = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;
