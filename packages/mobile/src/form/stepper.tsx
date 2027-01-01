import { View } from "react-native";
import * as Base from "@ui/base-native/stepper";
import { MinusIcon, PlusIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

export type StepperProps = {
  /** 现在的数，由使用方保存 */
  value: number;
  /** 数变了就调用，参数是新的数，已经在上下限以内 */
  onChange?: (value: number) => void;
  /** 下限和上限都是不小于 0 的整数 */
  min?: number;
  /** 上限，默认 99。要求和 min 一样 */
  max?: number;
  /** 点一下加或减多少，默认 1 */
  step?: number;
  /** 禁用：变灰，加减和直接输入都不行。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 只用来排布，例如 mt-2。要居中时，外面包一层 items-center */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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
  const caretColor = useColor("border-focus");

  return (
    <Base.Root
      value={value}
      onChange={onChange}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
    >
      {({ shown, canDecrease, canIncrease }) => (
        <View
          testID={testID}
          className={cx(
            "min-h-ui-control-lg flex-row items-center self-start rounded-ui-full px-1",
            disabled ? "bg-ui-bg-disabled" : "bg-ui-bg-sunken",
            className,
          )}
        >
          <Base.Decrease>
            {({ pressed }) => (
              <StepFace icon={MinusIcon} disabled={!canDecrease} pressed={pressed} />
            )}
          </Base.Decrease>
          <View className="min-w-12 items-center px-1">
            {/* 看不见，只用来撑开宽度：输入框自己不会随数字变宽 */}
            <Text className="text-ui-lg font-ui-medium opacity-0">{shown}</Text>
            <Base.Input
              // 不设 returnKeyType：iOS 会因此在数字键盘上方多出一条工具栏
              keyboardType="number-pad"
              maxLength={String(max).length}
              selectTextOnFocus
              selectionColor={caretColor}
              className={cx(
                "absolute -inset-y-3 inset-x-0 p-0 text-center text-ui-lg font-ui-medium",
                disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
              )}
            />
          </View>
          <Base.Increase>
            {({ pressed }) => (
              <StepFace icon={PlusIcon} disabled={!canIncrease} pressed={pressed} />
            )}
          </Base.Increase>
        </View>
      )}
    </Base.Root>
  );
}

type StepFaceProps = {
  /** 加号或减号 */
  icon: IconComponent;
  /** 到头了，或者整个禁用了 */
  disabled: boolean;
  /** 正被按着 */
  pressed: boolean;
};

/** 加减按钮画出来的圆 */
function StepFace({ icon: Icon, disabled, pressed }: StepFaceProps) {
  const color = useColor(disabled ? "text-disabled" : "text-primary");
  return (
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
  );
}
