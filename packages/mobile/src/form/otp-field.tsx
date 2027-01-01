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
import * as Otp from "@ui/base-native/otp";
import { cx } from "../common/lib";
import { move } from "../common/motion";
import { Text, useRegular } from "../common/text";

export type OtpFieldProps = Omit<InputProps, "maxLength" | "placeholder"> & {
  /** 只含数字 */
  value: string;
  /** 填的数字变了就调用，参数是改完以后的全部数字 */
  onChangeText?: (value: string) => void;
  /** 填满时调用，用来自动提交。出错时保留已填的内容 */
  onComplete?: (value: string) => void;
  /** 一共几位，默认 6 */
  length?: number;
  /** 格子下面的说明；有 error 时换成错误文字 */
  helper?: string;
  /** 出错的原因，显示在格子下面，格子描一圈错误色 */
  error?: string;
  /** 只用来排布，例如 mt-4 */
  className?: string;
};

/** 验证码 OtpField：一格一个数字，可以粘贴，短信里的验证码会自动填进来 */
export function OtpField({
  value,
  onChangeText,
  onComplete,
  length = 6,
  helper,
  error,
  className,
  onFocus,
  onBlur,
  autoFocus,
  ...rest
}: OtpFieldProps) {
  // Android 会把透明的文字颜色当成没有设置，显示成黑色，所以把整层调淡。不能调到 0，那样自动填充会跳过它
  const inputClass = useRegular(
    "absolute inset-0 p-0 text-ui-lg text-transparent android:opacity-1",
  );

  return (
    <Otp.Root
      value={value}
      onChangeText={onChangeText}
      onComplete={onComplete}
      length={length}
      autoFocus={autoFocus}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {({ current: active }) => (
        <View className={cx("gap-1.5", className)}>
          <View>
            <View className="flex-row gap-2">
              {Array.from({ length }, (_, index) => {
                const current = index === active;
                return (
                  <View
                    key={index}
                    className="min-h-ui-control-xl flex-1 items-center justify-center"
                  >
                    <FieldSurface error={Boolean(error)} />
                    {current ? (
                      <Caret />
                    ) : (
                      <Text className="text-ui-3xl font-ui-semibold leading-tight text-ui-text-primary">
                        {value[index]}
                      </Text>
                    )}
                    <FieldOutline active={current} error={Boolean(error)} />
                  </View>
                );
              })}
            </View>
            {/* 真正的输入框透明地盖在格子上面，点按、长按粘贴和自动填充都照常 */}
            <Otp.Input
              autoComplete="one-time-code"
              keyboardType="number-pad"
              {...rest}
              selectionColor="transparent"
              className={inputClass}
            />
          </View>
          <FieldNote helper={helper} error={error} className="" />
        </View>
      )}
    </Otp.Root>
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
      <View className="h-6 w-0.5 bg-ui-border-focus" />
    </Animated.View>
  );
}
