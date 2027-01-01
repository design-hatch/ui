import { useEffect } from "react";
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

/** 转一圈的时间，单位毫秒 */
const TURN = 1000;

export type SpinnerProps = {
  /** 转圈的边长，默认 20 */
  /**
   * 转圈的边长
   *
   * - `16`：放在文字旁边，例如按钮里
   * - `20`：单独放，或者放在大一号的按钮里
   */
  size?: 16 | 20;
  /** 跟随同一处的文字颜色，用 useColor 取 */
  color: string;
};

/**
 * 加载图标 Spinner：开口的一圈线，没有轨道。
 * 打开“减弱动态效果”时停住不转，所以旁边要有文字，例如“正在加载…”
 */
export function Spinner({ size = 20, color }: SpinnerProps) {
  const still = useReducedMotion();
  const angle = useSharedValue(0);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));
  useEffect(() => {
    if (still) return;
    angle.set(0);
    angle.set(withRepeat(withTiming(360, { duration: TURN, easing: Easing.linear }), -1));
    return () => cancelAnimation(angle);
  }, [still, angle]);

  return (
    <Animated.View style={[{ width: size, height: size }, spin]}>
      <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
        <Path
          d="M10 2.5a7.5 7.5 0 1 1-7.5 7.5"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}
