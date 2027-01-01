/*
 * 数字步进器的部件：加减和直接输入。规格见 docs/mobile/behavior.md。
 *
 * 整个引进来用：import * as Stepper from "@ui/base-native/stepper"，写成 <Stepper.Root>、<Stepper.Decrease>。
 */

import { createContext, use, useState } from "react";
import { clamp } from "../internal/range";
import { ActionButton, type ActionProps } from "./internal/action-button";
import { InputContext, type PartsChildren, renderParts } from "./internal/input-parts";
import { committedValue, digitsOf } from "./internal/stepper-value";
import { useTextInput } from "./internal/use-text-input";

export type { ActionProps } from "./internal/action-button";
export { Input, type InputProps } from "./text-input";

export type StepperState = {
  /** 输入框里显示的字 */
  shown: string;
  /** 能不能再减：没有禁用，也没到下限 */
  canDecrease: boolean;
  /** 能不能再加：没有禁用，也没到上限 */
  canIncrease: boolean;
};

type StepperContextValue = StepperState & {
  /** 加上 by，减的时候是负数 */
  shift: (by: number) => void;
  /** 点一下加或减多少 */
  step: number;
};

const StepperContext = createContext<StepperContextValue | null>(null);

function useStepper(): StepperContextValue {
  const stepper = use(StepperContext);
  if (!stepper) throw new Error("步进器的部件要写在 Root 里面");
  return stepper;
}

export type RootProps = {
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
  /** 里面放 Decrease、Input、Increase。写成函数时参数是 StepperState */
  children: PartsChildren<StepperState>;
};

/** 最外面，管现在的数和输到一半的字，自己不画任何东西 */
export function Root({ value, onChange, min, max, step, disabled = false, children }: RootProps) {
  /** 输到一半的文字；还没改过时是 null，显示 value */
  const [draft, setDraft] = useState<string | null>(null);
  // 按加减时从它算起：输到一半的话是刚输入的数
  const current = committedValue(draft, value, min, max);
  const shown = draft ?? String(value);
  const update = (next: number) => {
    if (next !== value) onChange?.(next);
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
  const stepper: StepperContextValue = {
    shown,
    canDecrease: !disabled && current > min,
    canIncrease: !disabled && current < max,
    step,
    shift: (by) => {
      setDraft(null);
      update(clamp(current + by, min, max));
    },
  };
  return (
    <StepperContext value={stepper}>
      <InputContext value={input}>{renderParts(children, stepper)}</InputContext>
    </StepperContext>
  );
}

/** 减号按钮，到了下限或禁用时不能点 */
export function Decrease(props: ActionProps) {
  const { canDecrease, shift, step } = useStepper();
  return <ActionButton {...props} disabled={!canDecrease} onPress={() => shift(-step)} />;
}

/** 加号按钮，到了上限或禁用时不能点 */
export function Increase(props: ActionProps) {
  const { canIncrease, shift, step } = useStepper();
  return <ActionButton {...props} disabled={!canIncrease} onPress={() => shift(step)} />;
}
