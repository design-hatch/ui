import { View } from "react-native";
import { cx } from "./lib";
import { withClasses } from "../parts/classes";

export type PressLayerProps = {
  /** 是不是正被按着，用 Pressable 给的 pressed */
  pressed: boolean;
  /** 圆角，和父级一致。也可以换掉默认的底色 */
  className?: string;
};

/** 按下时叠在底色上面的一层，淡入淡出。放在内容前面，父级是可点的那一块；圆角和父级一致 */
export function PressLayer({ pressed, className }: PressLayerProps) {
  return (
    <View
      pointerEvents="none"
      className={withClasses(
        cx(
          "absolute inset-0 bg-soft-bg-pressed transition-opacity duration-100",
          pressed ? "opacity-100" : "opacity-0",
        ),
        className,
      )}
    />
  );
}
