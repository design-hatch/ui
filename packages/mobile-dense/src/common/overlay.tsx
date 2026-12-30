import { Overlay as BaseOverlay, type OverlayProps } from "@ui/base-native/overlay";
import { View } from "react-native";
import { motion } from "./motion";

/** 浮层：盖住整个屏幕的一层。排队、返回键、键盘和读屏都在基础库里，这里只加遮罩的颜色和这一套的动效 */
export function Overlay(overlay: Omit<OverlayProps, "motion" | "backdrop">) {
  return (
    <BaseOverlay
      {...overlay}
      motion={motion}
      backdrop={<View className="flex-1 bg-dense-bg-overlay" />}
    />
  );
}
