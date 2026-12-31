import { Overlay as BaseOverlay, type OverlayProps } from "@ui/base-native/overlay";
import { View } from "react-native";
import { motion } from "./motion";

/**
 * 浮层：盖住整个屏幕的一层，带变暗的遮罩。弹层、对话框、抽屉、菜单都放在它里面，出现和离开的动画由它计时。
 * 要叠在一个开着的浮层上面，就写在那个浮层里面；要换成另一个，先关掉前一个。
 * 写在外面又不关前一个的，iOS 上要等前一个撤完才出现，Android 上直接叠上去。
 * 行为都在基础库里，这里只加遮罩的颜色和这一套的动效。不要变暗的（气泡提示）直接用基础库的 Overlay，不传 backdrop
 */
export function Overlay(overlay: Omit<OverlayProps, "motion" | "backdrop">) {
  return (
    <BaseOverlay
      {...overlay}
      motion={motion}
      backdrop={<View className="flex-1 bg-soft-bg-overlay" />}
    />
  );
}
