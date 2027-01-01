import { View } from "react-native";
import { cx } from "./lib";

export type FadeLayerProps = {
  /** 现在要不要这一层，改了就淡入或淡出 */
  visible: boolean;
  /** 底色、描边和圆角。看不见时也照写，颜色才不会变 */
  className: string;
};

/**
 * 时有时无的一层，单独淡入淡出，例如列表选中的底色、输入中的描边。放在内容前面。
 * 不在父级上用 transition-colors 从没有底色换过来：iOS 会从透明的黑色开始过渡，中间闪一下灰色
 */
export function FadeLayer({ visible, className }: FadeLayerProps) {
  return (
    <View
      pointerEvents="none"
      className={cx(
        "absolute inset-0 transition-opacity duration-100",
        visible ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
