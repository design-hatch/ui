"use client";

import { type ReactNode, useId } from "react";
import { Checkbox } from "./checkbox.tsx";
import { ChoiceItem } from "../parts/choice-item.tsx";
import { Disabled, useDisabled } from "../parts/disabled.ts";
import { mergeClasses } from "../common/lib.ts";
import { RadioMark, useRadioState } from "../parts/radio-mark.tsx";

type CardCommonProps = {
  title: ReactNode;
  /** 用一句话说明选它会怎样 */
  description?: ReactNode;
  /** 标题前面，在记号和文字之间，例如图标 */
  leading?: ReactNode;
  /** 右边，例如价格、标签。它也在点按范围里，不放按钮 */
  trailing?: ReactNode;
  /** 整张不能选，下面展开的控件也跟着禁用 */
  disabled?: boolean;
  /** 选中以后才出现在下面的，例如接着要填的输入框。点它不会改变选中 */
  children?: ReactNode;
  /** 改外框，例如 w-70。留白在 classNames.content */
  className?: string;
  /** content 是点按的那一行，children 是下面展开的 */
  classNames?: { content?: string; title?: string; description?: string; children?: string };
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

/** 选项卡片 OptionCard：选项要有一句说明才看得懂时，用它代替单选或复选，例如角色和导出方式 */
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
  const disabled = useDisabled(own);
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

function Card({
  title,
  description,
  leading,
  trailing,
  children,
  checked,
  disabled,
  className,
  classNames,
  mark,
}: CardProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <div
      className={mergeClasses(
        "group/check ground-ui-surface flex min-w-0 flex-col rounded-ui-md transition-[background-color,box-shadow] duration-ui-fast forced-colors:border",
        disabled
          ? "bg-ui-bg-disabled"
          : checked
            ? "bg-ui-bg-selected inset-ring-2 inset-ring-ui-border-selected forced-colors:outline-2 forced-colors:-outline-offset-2"
            : "bg-ui-bg-surface inset-ring inset-ring-ui-border-default hover:inset-ring-ui-brand-border",
        className,
      )}
    >
      <ChoiceItem
        render={
          <label className={mergeClasses("flex min-w-0 flex-1 gap-3 p-4", classNames?.content)} />
        }
      >
        <span className="flex h-[21px] items-center">{mark({ labelId, descriptionId })}</span>
        {leading}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            id={labelId}
            className={mergeClasses(
              "text-ui-md font-ui-medium",
              disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
              classNames?.title,
            )}
          >
            {title}
          </span>
          {description && (
            <span
              id={descriptionId}
              className={mergeClasses(
                "text-ui-sm",
                disabled ? "text-ui-text-disabled" : "text-ui-text-secondary",
                classNames?.description,
              )}
            >
              {description}
            </span>
          )}
        </span>
        {trailing}
      </ChoiceItem>
      {checked && children && (
        // 和标题左边对齐：留白 16、记号 16、间隔 12
        <div className={mergeClasses("min-w-0 pr-4 pb-4 pl-11", classNames?.children)}>
          <Disabled value={disabled}>{children}</Disabled>
        </div>
      )}
    </div>
  );
}
