import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
} from "react-native-reanimated";
import { FieldNote, FieldOutline, FieldSurface, type InputProps } from "../parts/field-box";
import { useOtpField } from "@ui/base-native/otp";
import { cx } from "../common/lib";
import { move } from "../common/motion";
import { Text, TextInput } from "../common/text";

export type OtpFieldProps = Omit<InputProps, "maxLength" | "placeholder"> & {
  /** 读屏念的名称 */
  label?: string;
  /** 只含数字 */
  value: string;
  onChangeText?: (value: string) => void;
  /** 填满时调用，用来自动提交。出错时保留已填的内容 */
  onComplete?: (value: string) => void;
  length?: number;
  helper?: string;
  error?: string;
  className?: string;
};

/** 验证码 OtpField：一格一个数字，可以粘贴，短信里的验证码会自动填进来 */
export function OtpField({
  label = "验证码",
  value,
  onChangeText,
  onComplete,
  length = 6,
  helper,
  error,
  className,
  onFocus,
  onBlur,
  autoFocus: wantsFocus,
  ...rest
}: OtpFieldProps) {
  const otp = useOtpField({
    label,
    value,
    onChangeText,
    onComplete,
    length,
    helper,
    error,
    autoFocus: wantsFocus,
    onFocus,
    onBlur,
  });

  return (
    <View className={cx("gap-1.5", className)}>
      <View>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="flex-row gap-2"
        >
          {Array.from({ length }, (_, index) => {
            const current = otp.current === index;
            return (
              <View
                key={index}
                className="min-h-soft-control-xl flex-1 items-center justify-center"
              >
                <FieldSurface error={Boolean(error)} />
                {current ? (
                  <Caret />
                ) : (
                  <Text className="text-soft-3xl font-soft-semibold leading-tight text-soft-text-primary">
                    {value[index]}
                  </Text>
                )}
                <FieldOutline active={current} error={Boolean(error)} />
              </View>
            );
          })}
        </View>
        {/* 真正的输入框透明地盖在格子上面，点按、长按粘贴、自动填充和读屏都照常 */}
        <TextInput
          autoComplete="one-time-code"
          keyboardType="number-pad"
          {...rest}
          {...otp.field}
          selectionColor="transparent"
          // Android 会把透明的文字颜色当成没有设置，显示成黑色，所以把整层调淡。不能调到 0，那样读屏和自动填充会跳过它
          className="absolute inset-0 p-0 text-soft-lg text-transparent android:opacity-1"
        />
      </View>
      <FieldNote helper={helper} error={error} className="" />
    </View>
  );
}

/** 和系统的光标一样，亮半秒、灭半秒；打开“减弱动态效果”时一直亮着 */
function Caret() {
  const still = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (still) return;
    // 加上淡入淡出的 100 毫秒，正好半秒
    const wait = 400;
    opacity.set(
      withRepeat(
        withSequence(withDelay(wait, move(0, "fast")), withDelay(wait, move(1, "fast"))),
        -1,
      ),
    );
  }, [still, opacity]);
  const blink = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.View style={blink}>
      <View className="h-6 w-0.5 bg-soft-border-focus" />
    </Animated.View>
  );
}
