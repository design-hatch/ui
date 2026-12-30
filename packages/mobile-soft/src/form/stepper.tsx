import { useState } from "react";
import { Pressable, View } from "react-native";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Text, TextInput } from "@/components/ui/text";

export type StepperProps = {
  /** 读屏念的名称，例如“人数上限” */
  label: string;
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
  label,
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  disabled = false,
  className,
  testID,
}: StepperProps) {
  /** 输到一半的文字；还没改过时是 null，显示 value */
  const [draft, setDraft] = useState<string | null>(null);
  const caretColor = useColor("border-focus");
  const clamp = (number: number) => Math.min(max, Math.max(min, number));
  // 输到一半就点加减时，从刚输入的数算起
  const current = draft ? clamp(Number(draft)) : value;
  const shown = draft ?? String(value);

  const update = (next: number) => {
    if (next !== value) onChange?.(next);
  };
  const shift = (by: number) => {
    setDraft(null);
    update(clamp(current + by));
  };

  return (
    <View
      testID={testID}
      className={cx(
        "min-h-12 flex-row items-center self-start rounded-ui-full px-1",
        disabled ? "bg-ui-bg-disabled" : "bg-ui-bg-sunken",
        className,
      )}
    >
      <StepButton
        icon={MinusIcon}
        label={`减少${label}`}
        value={current}
        disabled={disabled || current <= min}
        onPress={() => shift(-step)}
      />
      <View className="min-w-12 items-center px-1">
        {/* 看不见，只用来撑开宽度：输入框自己不会随数字变宽 */}
        <Text
          accessible={false}
          importantForAccessibility="no"
          className="text-ui-lg font-medium opacity-0"
        >
          {shown}
        </Text>
        <TextInput
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          editable={!disabled}
          // 不设 returnKeyType：iOS 会因此在数字键盘上方多出一条工具栏
          keyboardType="number-pad"
          maxLength={String(max).length}
          selectTextOnFocus
          value={shown}
          onChangeText={(text) => {
            const digits = text.replace(/\D/g, "");
            setDraft(digits);
            // 在范围内就马上交出去：Android 收起键盘后焦点还在，等离开才交的话，直接点保存会拿到旧的数
            if (digits && clamp(Number(digits)) === Number(digits)) update(Number(digits));
          }}
          onBlur={() => {
            // 超出范围的收回来；清空后离开，保留原来的数
            update(current);
            setDraft(null);
          }}
          selectionColor={caretColor}
          className={cx(
            "absolute -inset-y-3 inset-x-0 p-0 text-center text-ui-lg font-medium",
            disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
          )}
        />
      </View>
      <StepButton
        icon={PlusIcon}
        label={`增加${label}`}
        value={current}
        disabled={disabled || current >= max}
        onPress={() => shift(step)}
      />
    </View>
  );
}

function StepButton({
  icon: Icon,
  label,
  value,
  disabled,
  onPress,
}: {
  icon: IconComponent;
  label: string;
  value: number;
  disabled: boolean;
  onPress: () => void;
}) {
  const color = useColor(disabled ? "text-disabled" : "text-primary");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      // 点过以后读屏会念出新的数
      accessibilityValue={{ text: String(value) }}
      accessibilityState={{ disabled }}
      disabled={disabled}
      // 按钮是 40，点按区域扩大到 48
      hitSlop={4}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "h-10 w-10 items-center justify-center rounded-ui-full",
            // 去掉阴影要写 shadow-none，否则里面的图标会重新挂载
            disabled ? "shadow-none" : "bg-ui-bg-raised shadow-ui-sm",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-ui-full" />
          <Icon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
