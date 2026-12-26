import type { ComponentType, KeyboardEvent } from "react";

/** 拼接类名，忽略空值。不做去重：传进组件的 className 只用来排布，例如 flex-1、w-60 */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

/** 图标组件，lucide-react 的图标可以直接传 */
export type IconComponent = ComponentType<{ size?: number | string; className?: string }>;

/** 这次按键归输入法：拼音还没选完，回车和 Esc 不能当成保存、取消。Safari 选完才发按键，只能看 229 */
export const isComposing = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;

/** 当前是不是 Mac，只在浏览器里能用。要显示出来的用 kbd.tsx 的 useIsMac */
export const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** 键盘焦点，描在外面：实心的、有底色的控件用 */
export const focusOuter = "focus-visible:outline-2 focus-visible:outline-ui-border-focus";

/** 键盘焦点，描在里面：菜单项、图标按钮这类紧挨着别的东西的用 */
export const focusInner = cx(focusOuter, "focus-visible:-outline-offset-2");

/** 悬停和按下叠的一层，垫在文字下面、底色上面。只换这一层的颜色，底色不用另配悬停的 */
export const layer =
  "relative isolate after:absolute after:inset-0 after:-z-1 after:rounded-[inherit] after:transition-colors after:duration-ui-fast";

/** 配合 layer 用。菜单展开着时，打开它的按钮保持按下的样子 */
export const layerHover =
  "hover:after:bg-ui-bg-hover active:after:bg-ui-bg-pressed data-popup-open:after:bg-ui-bg-pressed";
