import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { cx, useColor } from "../common/lib";
import { move } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Spinner } from "../feedback/spinner";

/** 圆钮从关到开走多远：宽 52，左右各留 4，圆钮 24 */
const TRAVEL = 20;

export type SwitchProps = {
  value: boolean;
  onValueChange?: (value: boolean) => void;
  /** 读屏念的名称，说清开关的是什么，例如“消息通知” */
  label: string;
  /** 正在等结果，这时不能点。圆钮停在 value 的位置 */
  loading?: boolean;
  disabled?: boolean;
  /** 只用来排布，例如 self-center */
  className?: string;
  testID?: string;
};

/** 开关 Switch：切换后立即生效，不需要再点保存 */
export function Switch({
  value,
  onValueChange,
  label,
  loading = false,
  disabled = false,
  className,
  testID,
}: SwitchProps) {
  const spinnerColor = useColor(value ? "brand-solid" : "control-off");
  const inactive = disabled || loading;
  const offset = useSharedValue(value ? TRAVEL : 0);
  useEffect(() => {
    offset.set(move(value ? TRAVEL : 0));
  }, [value, offset]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: inactive, busy: loading }}
      disabled={inactive}
      // 高 32，点按区域扩大到 48
      hitSlop={{ top: 8, bottom: 8 }}
      onPress={() => onValueChange?.(!value)}
      testID={testID}
      className={cx("h-8 w-[52px]", className)}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "flex-1 justify-center rounded-soft-full px-1 transition-colors duration-100",
            disabled
              ? value
                ? "bg-soft-brand-muted"
                : "bg-soft-bg-disabled"
              : value
                ? pressed
                  ? "bg-soft-brand-solid-pressed"
                  : "bg-soft-brand-solid"
                : "bg-soft-control-off",
          )}
        >
          <PressLayer pressed={pressed && !value} className="rounded-soft-full" />
          <Animated.View style={[{ width: 24 }, slide]}>
            <View className="h-6 w-6 items-center justify-center rounded-soft-full bg-soft-control-knob shadow-soft-sm">
              {loading && !disabled && <Spinner size={16} color={spinnerColor} />}
            </View>
          </Animated.View>
        </View>
      )}
    </Pressable>
  );
}
