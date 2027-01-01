import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useFollow } from "@ui/base-native/follow";
import { usePressable } from "@ui/base-native/pressable";
import { useToggle } from "@ui/base-native/toggle";
import { cx, useColor } from "../common/lib";
import { motion } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Spinner } from "../feedback/spinner";
import { useDisabled } from "../common/environment";

/** 圆钮从关到开走多远：宽 52，左右各留 4，圆钮 24 */
const TRAVEL = 20;

export type SwitchProps = {
  /** 现在是开还是关，由使用方保存 */
  value: boolean;
  /** 点了开关时调用，参数是要换成的值 */
  onValueChange?: (value: boolean) => void;
  /** 正在等结果，这时不能点。圆钮停在 value 的位置 */
  loading?: boolean;
  /** 禁用：变灰，不能点。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 只用来排布，例如 self-center */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 开关 Switch：切换后立即生效，不需要再点保存 */
export function Switch({
  value,
  onValueChange,
  loading = false,
  disabled: wantsDisabled,
  className,
  testID,
}: SwitchProps) {
  const disabled = useDisabled(wantsDisabled);
  const spinnerColor = useColor(value ? "brand-solid" : "control-off");
  const toggle = useToggle(value, (next) => onValueChange?.(next));
  const control = usePressable({ disabled, loading, onPress: toggle });
  const position = useFollow({ motion, to: value ? 1 : 0 });
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: position.get() * TRAVEL }] }));

  return (
    <Pressable {...control.props} testID={testID} className={cx("h-8 w-[52px]", className)}>
      {({ pressed }) => (
        <View
          className={cx(
            "flex-1 justify-center rounded-ui-full px-1 transition-colors duration-100",
            disabled
              ? value
                ? "bg-ui-brand-muted"
                : "bg-ui-bg-disabled"
              : value
                ? pressed
                  ? "bg-ui-brand-solid-pressed"
                  : "bg-ui-brand-solid"
                : "bg-ui-control-off",
          )}
        >
          <PressLayer pressed={pressed && !value} className="rounded-ui-full" />
          <Animated.View style={[{ width: 24 }, slide]}>
            <View className="h-6 w-6 items-center justify-center rounded-ui-full bg-ui-control-knob shadow-ui-sm">
              {loading && !disabled && <Spinner size={16} color={spinnerColor} />}
            </View>
          </Animated.View>
        </View>
      )}
    </Pressable>
  );
}
