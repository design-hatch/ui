import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { useStepper } from "@ui/base-native/stepper";
import { MinusIcon, PlusIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text, TextInput } from "../common/text";
import { useDisabled } from "../common/environment";

export type StepperProps = {
  value: number;
  onChange?: (value: number) => void;
  /** 下限和上限都是不小于 0 的整数 */
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** 只用来排布，例如 mt-2。要居中时，外面包一层 items-center */
  className?: string;
  testID?: string;
};

/** 数字步进器 Stepper：小范围调整数量，点中间的数字可以直接输入 */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  disabled: wantsDisabled,
  className,
  testID,
}: StepperProps) {
  const disabled = useDisabled(wantsDisabled);
  const { shown, canDecrease, canIncrease, decrease, increase, input } = useStepper({
    value,
    onChange,
    min,
    max,
    step,
    disabled,
  });
  const caretColor = useColor("border-focus");

  return (
    <View
      testID={testID}
      className={cx(
        "min-h-soft-control-lg flex-row items-center self-start rounded-soft-full px-1",
        disabled ? "bg-soft-bg-disabled" : "bg-soft-bg-sunken",
        className,
      )}
    >
      <StepButton icon={MinusIcon} disabled={!canDecrease} onPress={decrease} />
      <View className="min-w-12 items-center px-1">
        {/* 看不见，只用来撑开宽度：输入框自己不会随数字变宽 */}
        <Text className="text-soft-lg font-soft-medium opacity-0">{shown}</Text>
        <TextInput
          {...input.field}
          // 不设 returnKeyType：iOS 会因此在数字键盘上方多出一条工具栏
          keyboardType="number-pad"
          maxLength={String(max).length}
          selectTextOnFocus
          selectionColor={caretColor}
          className={cx(
            "absolute -inset-y-3 inset-x-0 p-0 text-center text-soft-lg font-soft-medium",
            disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
          )}
        />
      </View>
      <StepButton icon={PlusIcon} disabled={!canIncrease} onPress={increase} />
    </View>
  );
}

function StepButton({
  icon: Icon,
  disabled,
  onPress,
}: {
  icon: IconComponent;
  disabled: boolean;
  onPress: () => void;
}) {
  const color = useColor(disabled ? "text-disabled" : "text-primary");
  const button = usePressable({ disabled, onPress });
  return (
    <Pressable {...button.props}>
      {({ pressed }) => (
        <View
          className={cx(
            "h-10 w-10 items-center justify-center rounded-soft-full",
            // 去掉阴影要写 shadow-none，否则里面的图标会重新挂载
            disabled ? "shadow-none" : "bg-soft-bg-raised shadow-soft-sm",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-soft-full" />
          <Icon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
