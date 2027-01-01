"use client";

import { type ReactNode, useId } from "react";
import { Checkbox } from "./checkbox.tsx";
import { ChoiceItem } from "../parts/choice-item.tsx";
import { useFieldDisabled } from "../parts/form-item-context.ts";
import { cx, mergeClasses } from "../common/lib.ts";
import { RadioMark, useRadioState } from "./radio.tsx";

type CardCommonProps = {
  title: string;
  /** 用一句话说明选它会怎样 */
  description?: ReactNode;
  disabled?: boolean;
  /** 只用来排布，例如 w-70 */
  className?: string;
};

export type OptionCardProps = CardCommonProps &
  (
    | {
        /** 单选：放在 RadioGroup 里，选中哪个由它的 value 决定 */
        value: string;
        checked?: undefined;
      }
    | {
        /** 多选：不放在 RadioGroup 里，每张卡片自己传有没有选中 */
        checked: boolean;
        onCheckedChange: (checked: boolean) => void;
        name?: string;
        value?: string;
      }
  );

/** 选项卡片 OptionCard：选项要有一句说明才看得懂时，用它代替单选或复选，例如角色、方案和导出方式 */
export function OptionCard(props: OptionCardProps) {
  return props.checked === undefined ? <SingleCard {...props} /> : <MultipleCard {...props} />;
}

function SingleCard({ value, disabled: own, ...card }: CardCommonProps & { value: string }) {
  const { checked, disabled } = useRadioState(value, own);
  return (
    <Card
      {...card}
      checked={checked}
      disabled={disabled}
      mark={(ids) => <RadioMark value={value} disabled={disabled} {...ids} />}
    />
  );
}

function MultipleCard({
  checked,
  onCheckedChange,
  disabled: own,
  name,
  value,
  ...card
}: Extract<OptionCardProps, { checked: boolean }>) {
  const disabled = useFieldDisabled(own);
  return (
    <Card
      {...card}
      checked={checked}
      disabled={disabled}
      mark={({ labelId, descriptionId }) => (
        <Checkbox
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          name={name}
          value={value}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
        />
      )}
    />
  );
}

type CardProps = CardCommonProps & {
  checked: boolean;
  disabled: boolean;
  mark: (ids: { labelId: string; descriptionId?: string }) => ReactNode;
};

function Card({ title, description, checked, disabled, className, mark }: CardProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <ChoiceItem
      render={
        <label
          className={mergeClasses(
            "group/check ground-ui-surface flex min-w-0 gap-3 rounded-ui-md p-4 transition-[background-color,box-shadow] duration-ui-fast forced-colors:border",
            disabled
              ? "bg-ui-bg-disabled"
              : checked
                ? "bg-ui-bg-selected inset-ring-2 inset-ring-ui-border-selected forced-colors:outline-2 forced-colors:-outline-offset-2"
                : "bg-ui-bg-surface inset-ring inset-ring-ui-border-default hover:inset-ring-ui-brand-border",
            className,
          )}
        />
      }
    >
      <span className="flex h-[21px] items-center">{mark({ labelId, descriptionId })}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          id={labelId}
          className={cx(
            "text-ui-md font-ui-medium",
            disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
          )}
        >
          {title}
        </span>
        {description && (
          <span
            id={descriptionId}
            className={cx(
              "text-ui-sm",
              disabled ? "text-ui-text-disabled" : "text-ui-text-secondary",
            )}
          >
            {description}
          </span>
        )}
      </span>
    </ChoiceItem>
  );
}
