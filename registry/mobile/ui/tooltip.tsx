import { type ComponentRef, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { FloatingPanel } from "@/components/ui/floating-panel";
import { cx, useColor } from "@/components/ui/lib";
import { usePresence } from "@/components/ui/motion";
import { PopIn } from "@/components/ui/pop-in";
import { Text } from "@/components/ui/text";

/** 气泡在目标的哪一边 */
export type TooltipPlacement = "top" | "bottom" | "left" | "right";

type Box = { x: number; y: number; width: number; height: number };
type Size = { width: number; height: number };

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

/** 箭头底边长 18、高 8，伸进气泡 1，接缝处不会露出细线 */
const ARROW = { base: 18, height: 8, overlap: 1 } as const;
const ARROW_PATHS: Record<TooltipPlacement, string> = {
  top: "M0 0h18c-3.6 0-5 1.6-6.6 4.6l-0.9 1.8q-1.5 2.5-3 0l-0.9-1.8c-1.6-3-3-4.6-6.6-4.6z",
  bottom: "M0 8h18c-3.6 0-5-1.6-6.6-4.6l-0.9-1.8q-1.5-2.5-3 0l-0.9 1.8c-1.6 3-3 4.6-6.6 4.6z",
  left: "M0 0v18c0-3.6 1.6-5 4.6-6.6l1.8-0.9q2.5-1.5 0-3l-1.8-0.9c-3-1.6-4.6-3-4.6-6.6z",
  right: "M8 0v18c0-3.6-1.6-5-4.6-6.6l-1.8-0.9q-2.5-1.5 0-3l1.8-0.9c3-1.6 4.6-3 4.6-6.6z",
};
/** 箭头尖和目标之间留的空 */
const GAP = 4;
/** 气泡和目标的距离：箭头露在外面的部分加上空隙 */
const REACH = ARROW.height - ARROW.overlap + GAP;
/** 气泡离屏幕边缘至少这么远 */
const MARGIN = 16;
/** 箭头要避开气泡的圆角 */
const CORNER = 16;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(Math.max(min, max), value));

/** 算出气泡放在哪里、箭头在气泡边上的哪个位置。这一边放不下就换到对面 */
function place(
  wanted: TooltipPlacement,
  target: Box,
  bubble: Size,
  screen: Size & { top: number; bottom: number },
) {
  const room: Record<TooltipPlacement, boolean> = {
    top: target.y - REACH - bubble.height >= screen.top,
    bottom: target.y + target.height + REACH + bubble.height <= screen.height - screen.bottom,
    left: target.x - REACH - bubble.width >= MARGIN,
    right: target.x + target.width + REACH + bubble.width <= screen.width - MARGIN,
  };
  const side = !room[wanted] && room[OPPOSITE[wanted]] ? OPPOSITE[wanted] : wanted;
  const vertical = side === "top" || side === "bottom";
  const middle = vertical ? target.x + target.width / 2 : target.y + target.height / 2;
  const length = vertical ? bubble.width : bubble.height;
  const start = vertical
    ? clamp(middle - length / 2, MARGIN, screen.width - MARGIN - length)
    : clamp(middle - length / 2, screen.top, screen.height - screen.bottom - length);
  const arrow = clamp(middle - start - ARROW.base / 2, CORNER, length - CORNER - ARROW.base);
  const edge = {
    top: target.y - REACH - bubble.height,
    bottom: target.y + target.height + REACH,
    left: target.x - REACH - bubble.width,
    right: target.x + target.width + REACH,
  }[side];
  return {
    side,
    bubble: vertical ? { left: start, top: edge } : { left: edge, top: start },
    arrow: vertical
      ? { left: arrow, [OPPOSITE[side]]: ARROW.overlap - ARROW.height }
      : { top: arrow, [OPPOSITE[side]]: ARROW.overlap - ARROW.height },
  };
}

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
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [target, setTarget] = useState<Box | null>(null);
  useLayoutEffect(() => {
    if (!visible) return;
    ref.current?.measureInWindow((x, y, width, height) => setTarget({ x, y, width, height }));
  }, [visible]);

  // Modal 显示出来以后才开始动画，不然开头几帧看不到
  const [shown, setShown] = useState(false);
  const { mounted, progress } = usePresence(visible, { ready: shown });
  if (!mounted && shown) setShown(false);

  return (
    <View className={cx("flex-row items-start", className)}>
      <View ref={ref} collapsable={false}>
        {children}
      </View>
      <Modal
        visible={mounted && target !== null}
        transparent
        animationType="none"
        statusBarTranslucent
        navigationBarTranslucent
        onShow={() => setShown(true)}
        onRequestClose={onClose}
      >
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        {target && (
          <Bubble
            text={text}
            target={target}
            placement={placement}
            progress={progress}
            onClose={onClose}
          />
        )}
      </Modal>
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
  target: Box;
  placement: TooltipPlacement;
  progress: SharedValue<number>;
  onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const color = useColor("brand-solid");
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const { side, bubble, arrow } = place(placement, target, size, { width, height, top, bottom });
  const vertical = side === "top" || side === "bottom";
  const beside = Math.max(target.x, width - target.x - target.width) - REACH;

  return (
    <PopIn
      progress={progress}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      style={[
        { position: "absolute", maxWidth: (vertical ? width - MARGIN : beside) - MARGIN },
        bubble,
      ]}
    >
      <FloatingPanel rounded="rounded-ui-xl" className="bg-ui-brand-solid px-4 py-3">
        <View
          accessible
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          // 读屏点不到旁边的空白，在文字上点两下就关闭
          accessibilityActions={[{ name: "activate", label: "关闭" }]}
          onAccessibilityAction={onClose}
        >
          <Text className="text-ui-sm font-medium text-ui-brand-on-solid">{text}</Text>
        </View>
        <View style={[{ position: "absolute" }, arrow]}>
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
