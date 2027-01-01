import { Collapse as BaseCollapse } from "@ui/base-native/collapse";
import type { ReactNode } from "react";
import { motion } from "./motion";

export type CollapseProps = {
  /** 是不是展开着。改了就放展开或收起的动画 */
  visible: boolean;
  /** 展开后的内容，高度按它自己的来 */
  children: ReactNode;
};

/** 向下展开、向上收起，下面的内容跟着让位。横幅、折叠面板用它。一开始就展开的直接显示，不放动画 */
export function Collapse(props: CollapseProps) {
  return <BaseCollapse {...props} motion={motion} />;
}
