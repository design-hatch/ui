import { type ComponentRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AccessibilityInfo, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { Cutout, type Size } from "@ui/mobile-soft/cutout";
import { haptic } from "@ui/base-native/haptics";
import { useColor } from "@ui/mobile-soft/lib";
import { StatusIcon } from "@ui/mobile-soft/status-icon";
import { Text } from "@ui/mobile-soft/text";

/** 取景框的边长 */
const FRAME = 248;
/** 和 radius-2xl 一样 */
const RADIUS = 20;
/** 四个边角 */
const MARKS =
  "M2 44v-22a20 20 0 0 1 20-20h22m160 0h22a20 20 0 0 1 20 20v22m0 160v22a20 20 0 0 1-20 20h-22m-160 0h-22a20 20 0 0 1-20-20v-22";

/** 扫描线离取景框的边至少这么远，四边一样 */
const INSET = 20;
const LINE = 3;
const TRAVEL = { top: INSET, middle: (FRAME - LINE) / 2, bottom: FRAME - INSET - LINE } as const;
/** 扫描线走一趟的时间，单位毫秒 */
const SWEEP = 2000;

/** scanning 正在扫，detected 识别到了，error 扫到了但不是要的码 */
export type ScanFrameState = "scanning" | "detected" | "error";

const HINTS: Record<ScanFrameState, string> = {
  scanning: "将二维码放入框内",
  detected: "已识别，正在打开…",
  error: "这不是有效的二维码，换一个试试",
};

export type ScanFrameProps = {
  /** 识别到时停住相机，把它改成 detected，会轻轻震一下。error 时相机继续扫，不用让人点重试 */
  state?: ScanFrameState;
  /** 框下面的话：扫描中写清要扫什么，识别不了时写哪里不对 */
  hint?: string;
  /** 停住扫描线。相机停下、换到别的页面时传 true */
  paused?: boolean;
  testID?: string;
};

/**
 * 扫码框 ScanFrame：铺满父级，中间留空，四周压暗。放在相机画面上面、顶部栏和扫码工具下面，相机和识别由项目负责。
 * 取景框在偏上的位置，手机拿得低也对得准。没有相机权限时改用整页状态
 */
export function ScanFrame({
  state = "scanning",
  hint = HINTS[state],
  paused = false,
  testID,
}: ScanFrameProps) {
  const mark = useColor(state === "detected" ? "success-solid" : "text-on-media");

  // 上面留两份空，下面留三份
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [area, setArea] = useState<Size>();
  // 显示出来之前就量好，不然会先看到一下没压暗的画面
  useLayoutEffect(() => {
    ref.current?.measure((_x, _y, width, height) => {
      if (width > 0) setArea({ width, height });
    });
  }, []);
  const frame = area && {
    left: Math.round((area.width - FRAME) / 2),
    top: Math.round((area.height - FRAME) * 0.4),
    width: FRAME,
    height: FRAME,
  };

  const previous = useRef(state);
  useEffect(() => {
    if (state === previous.current) return;
    previous.current = state;
    if (state === "detected") haptic("detect");
    if (state !== "scanning") {
      AccessibilityInfo.announceForAccessibilityWithOptions(hint, { queue: true });
    }
  }, [state, hint]);

  return (
    // 点按留给下面的相机，例如点一下对焦
    <View
      ref={ref}
      pointerEvents="none"
      testID={testID}
      onLayout={(event) => setArea(event.nativeEvent.layout)}
      className="absolute inset-0"
    >
      {area && frame && (
        <>
          <Cutout area={area} frame={frame} radius={RADIUS} />
          <View style={{ position: "absolute", ...frame }} className="items-center justify-center">
            <View className="absolute inset-0">
              <Svg width={FRAME} height={FRAME}>
                <Path
                  d={MARKS}
                  fill="none"
                  stroke={mark}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
            {state === "scanning" && <ScanLine paused={paused} />}
            {state === "detected" && <StatusIcon tone="success" size={56} />}
          </View>
          <View
            style={{ top: frame.top + FRAME }}
            className="absolute inset-x-0 flex-row items-center justify-center gap-1.5 px-4 pt-6"
          >
            {state === "error" && <StatusIcon tone="error" size={20} />}
            <Text className="shrink text-center text-soft-md text-soft-text-on-media">{hint}</Text>
          </View>
        </>
      )}
    </View>
  );
}

/** 来回移动的扫描线。应用退到后台时动画会自己停；打开“减弱动态效果”时停在中间 */
function ScanLine({ paused }: { paused: boolean }) {
  const still = useReducedMotion();
  const running = !paused && !still;
  const top = useSharedValue<number>(TRAVEL.middle);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() }] }));
  useEffect(() => {
    if (!running) return;
    top.set(TRAVEL.top);
    top.set(
      withRepeat(withTiming(TRAVEL.bottom, { duration: SWEEP, easing: Easing.linear }), -1, true),
    );
    return () => cancelAnimation(top);
  }, [running, top]);

  return (
    <Animated.View style={[{ position: "absolute", top: 0, left: INSET, right: INSET }, slide]}>
      <View style={{ height: LINE }} className="rounded-soft-full bg-soft-brand-solid" />
    </Animated.View>
  );
}
