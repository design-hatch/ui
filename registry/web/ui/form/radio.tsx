"use client";

import type { ReactNode } from "react";
import {
  type ChoiceGroupProps,
  ChoiceLabel,
  RadioMark,
  SingleChoice,
  type SingleValueProps,
} from "@/components/ui/parts/choice-group";
import { cx, focusRing } from "@/components/ui/lib";

export type RadioOption<Value extends string = string> = {
  value: Value;
  /** 选项文字，可以带链接 */
  label: ReactNode;
  disabled?: boolean;
};

export type RadioGroupProps<Value extends string> = ChoiceGroupProps &
  SingleValueProps<Value> & {
    /** 不多于 5 个，再多用下拉选择 */
    options: readonly RadioOption<Value>[];
  };

/**
 * 单选 Radio：选项不多于 5 个时，全部列出来选一个；每一项都要解释时用选项卡片。
 * 整组只停一次 Tab，方向键换到哪个就选中哪个。可以受控，也可以只写 name 放进 <form>
 */
export function RadioGroup<Value extends string>(props: RadioGroupProps<Value>) {
  return (
    <SingleChoice {...props} listClassName="flex flex-col items-start gap-2">
      {({ value, label }: RadioOption<Value>, state) => (
        // 上下各扩 4，和间隔接上，点按的范围凑够 44。垫在文字下面，不挡里面的链接
        <ChoiceLabel className="group/check relative isolate flex max-w-full items-start gap-3 py-1.5 before:absolute before:inset-x-0 before:-inset-y-1 before:-z-1">
          <RadioMark value={value} state={state} className={focusRing} />
          <span
            id={state.labelId}
            className={cx(
              "min-w-0 text-ui-lg wrap-anywhere",
              state.disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
            )}
          >
            {label}
          </span>
        </ChoiceLabel>
      )}
    </SingleChoice>
  );
}
