import { Overlay as BaseOverlay, type OverlayProps } from "@ui/base-native/overlay";
import { View } from "react-native";
import { motion } from "./motion";

/**
 * 浮层：盖住整个屏幕的一层，默认带遮罩。弹层、对话框、抽屉、菜单都放在它里面，出现和离开的动画由它计时。
 * 不嵌套的同一时间只有一个，后打开的等前一个撤完再出现。要叠在一个开着的浮层上面，就写在那个浮层里面。
 * 行为都在基础库里，这里只加遮罩的颜色和这一套的动效
 */
export function Overlay({
  dim = true,
  ...overlay
}: Omit<OverlayProps, "motion" | "backdrop"> & {
  /** 遮罩要不要变暗。关掉后看不见遮罩，点别处照样关闭，例如气泡提示 */
  dim?: boolean;
}) {
  return (
    <BaseOverlay
      {...overlay}
      motion={motion}
      backdrop={dim && <View className="flex-1 bg-soft-bg-overlay" />}
    />
  );
}
