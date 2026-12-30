import { FadeLayer } from "./fade-layer";
import { cx } from "./lib";

/** 按下时叠在底色上面的一层，淡入淡出。放在内容前面，父级是可点的那一块；圆角和父级一致 */
export function PressLayer({ pressed, className }: { pressed: boolean; className?: string }) {
  return <FadeLayer visible={pressed} className={cx("bg-dense-bg-pressed", className)} />;
}
