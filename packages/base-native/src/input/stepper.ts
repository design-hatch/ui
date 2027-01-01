import { useState } from "react";
import { clamp } from "../internal/range";
import { committedValue, digitsOf } from "./internal/stepper-value";
import { type TextInputState, useTextInput } from "./text-input";

export type StepperOptions = {
  /** 现在的数 */
  value: number;
  /** 数变了就调用，参数是新的数，已经在上下限以内 */
  onChange?: (value: number) => void;
  /** 下限和上限都是不小于 0 的整数 */
  min: number;
  /** 上限，要求和 min 一样 */
  max: number;
  /** 点一下加或减多少 */
  step: number;
  /** 禁用：加减和直接输入都不行。默认不禁用 */
  disabled?: boolean;
};

export type StepperState = {
  /** 按加减时从它算起：输到一半的话是刚输入的数 */
  current: number;
  /** 输入框里显示的字 */
  shown: string;
  /** 能不能再减：没有禁用，也没到下限。减号按钮按它禁用 */
  canDecrease: boolean;
  /** 能不能再加：没有禁用，也没到上限。加号按钮按它禁用 */
  canIncrease: boolean;
  /** 减一次，写在减号按钮的 onPress 上 */
  decrease: () => void;
  /** 加一次，写在加号按钮的 onPress 上 */
  increase: () => void;
  /** 中间那个能直接输入的框，field 展开到 TextInput 上 */
  input: TextInputState;
};

/** 数字步进器的值、加减和直接输入。规格见 docs/mobile/behavior.md */
export function useStepper({
  value,
  onChange,
  min,
  max,
  step,
  disabled = false,
}: StepperOptions): StepperState {
  /** 输到一半的文字；还没改过时是 null，显示 value */
  const [draft, setDraft] = useState<string | null>(null);
  const current = committedValue(draft, value, min, max);
  const shown = draft ?? String(value);
  const update = (next: number) => {
    if (next !== value) onChange?.(next);
  };
  const shift = (by: number) => {
    setDraft(null);
    update(clamp(current + by, min, max));
  };
  const input = useTextInput({
    value: shown,
    disabled,
    onChangeText: (text) => {
      const digits = digitsOf(text);
      setDraft(digits);
      // 在范围内就马上交出去：Android 收起键盘后焦点还在，等离开才交的话，直接点保存会拿到旧的数
      if (digits && clamp(Number(digits), min, max) === Number(digits)) update(Number(digits));
    },
    onBlur: () => {
      // 超出范围的收回来；清空后离开，保留原来的数
      update(current);
      setDraft(null);
    },
  });

  return {
    current,
    shown,
    canDecrease: !disabled && current > min,
    canIncrease: !disabled && current < max,
    decrease: () => shift(-step),
    increase: () => shift(step),
    input,
  };
}
