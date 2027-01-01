import {
  type BubbleShape,
  type BubbleSide,
  type BubbleTarget,
  useBubble,
  useBubbleAnchor,
} from "@ui/base-native/bubble";
import { Overlay } from "@ui/base-native/overlay";
import type { ReactNode } from "react";
import { View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { cx, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { Text } from "../common/text";
import { FloatingPanel } from "../parts/floating-panel";
import { PopIn } from "../common/pop-in";

/** 气泡在目标的哪一边 */
export type TooltipPlacement = BubbleSide;

/** 箭头底边长 18、高 8，伸进气泡 1；箭头尖离目标 4；气泡离屏幕边缘至少 16；箭头避开圆角 16 */
const ARROW = { base: 18, height: 8, overlap: 1 } as const;
const SHAPE: BubbleShape = { arrow: ARROW, gap: 4, margin: 16, corner: 16 };
const ARROW_PATHS: Record<TooltipPlacement, string> = {
  top: "M0 0h18c-3.6 0-5 1.6-6.6 4.6l-0.9 1.8q-1.5 2.5-3 0l-0.9-1.8c-1.6-3-3-4.6-6.6-4.6z",
  bottom: "M0 8h18c-3.6 0-5-1.6-6.6-4.6l-0.9-1.8q-1.5-2.5-3 0l-0.9 1.8c-1.6 3-3 4.6-6.6 4.6z",
  left: "M0 0v18c0-3.6 1.6-5 4.6-6.6l1.8-0.9q2.5-1.5 0-3l-1.8-0.9c-3-1.6-4.6-3-4.6-6.6z",
  right: "M8 0v18c0-3.6-1.6-5-4.6-6.6l-1.8-0.9q-2.5-1.5 0-3l1.8-0.9c3-1.6 4.6-3 4.6-6.6z",
};

export type TooltipProps = {
  /** 不超过两行 */
  text: string;
  visible: boolean;
  /** 点气泡以外的地方、按 Android 返回键时调用 */
  onClose: () => void;
  /** 气泡在目标的哪一边；那一边放不下时自动换到对面 */
  placement?: TooltipPlacement;
  /** 箭头指向的目标，例如一个图标按钮 */
  children: ReactNode;
  /** 只用来排布，例如 self-end */
  className?: string;
};

/** 气泡提示 Tooltip：包住要解释的图标或新功能，箭头指向它。一次只出现一个 */
export function Tooltip({
  text,
  visible,
  onClose,
  placement = "top",
  children,
  className,
}: TooltipProps) {
  const { ref, target } = useBubbleAnchor(visible);

  return (
    <View className={cx("flex-row items-start", className)}>
      <View ref={ref} collapsable={false}>
        {children}
      </View>
      {/* 不变暗，所以不用组件库的 Overlay */}
      <Overlay visible={visible && target !== null} motion={motion} onDismiss={onClose}>
        {(progress) =>
          target && (
            <Bubble
              text={text}
              target={target}
              placement={placement}
              progress={progress}
              onClose={onClose}
            />
          )
        }
      </Overlay>
    </View>
  );
}

function Bubble({
  text,
  target,
  placement,
  progress,
  onClose,
}: {
  text: string;
  target: BubbleTarget;
  placement: TooltipPlacement;
  progress: SharedValue<number>;
  onClose: () => void;
}) {
  const color = useColor("brand-solid");
  const insets = useSafeAreaInsets();
  const { side, onLayout, style, arrow } = useBubble({ target, placement, shape: SHAPE, insets });
  const vertical = side === "top" || side === "bottom";

  return (
    <PopIn progress={progress} onLayout={onLayout} style={style}>
      <FloatingPanel rounded="rounded-soft-xl" className="bg-soft-brand-solid px-4 py-3">
        <View
          accessible
          // 读屏点不到旁边的空白，在文字上点两下就关闭
          accessibilityActions={[{ name: "activate", label: "关闭" }]}
          onAccessibilityAction={onClose}
        >
          <Text className="text-soft-sm font-soft-medium text-soft-brand-on-solid">{text}</Text>
        </View>
        <View style={arrow}>
          <Svg
            width={vertical ? ARROW.base : ARROW.height}
            height={vertical ? ARROW.height : ARROW.base}
          >
            <Path d={ARROW_PATHS[side]} fill={color} />
          </Svg>
        </View>
      </FloatingPanel>
    </PopIn>
  );
}
