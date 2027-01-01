"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useSelectedSpot } from "@ui/base-web/selected-spot";
import { useRef } from "react";
import { ChoiceItem } from "../parts/choice-item.tsx";
import { useFieldDisabled } from "../parts/form-item-context.ts";
import { cx, focusInner, type IconComponent, mergeClasses } from "../common/lib.ts";
import { Tooltip } from "../feedback/tooltip.tsx";

export type SegmentOption<Value extends string = string> = {
  value: Value;
  label: string;
  icon?: IconComponent;
  disabled?: boolean;
};

export type SegmentedControlProps<Value extends string> = {
  /** 2 到 5 个 */
  options: readonly SegmentOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  /** 只显示图标，名称用文字提示写出来 */
  iconOnly?: boolean;
  disabled?: boolean;
  /** 没有放在表单项里时要写，说明切换的是什么，例如“时间范围” */
  "aria-label"?: string;
  /** 只用来排布，例如 w-full，每一段会跟着变宽 */
  className?: string;
};

/** 分段控件 SegmentedControl：切换同一份内容的看法，切换后立即生效 */
export function SegmentedControl<Value extends string>({
  options,
  value,
  onValueChange,
  iconOnly = false,
  disabled: own,
  className,
  ...rest
}: SegmentedControlProps<Value>) {
  const disabled = useFieldDisabled(own);
  const root = useRef<HTMLDivElement>(null);
  // 底色只认外面传的 value：没有改 value，点了也不动
  const spot = useSelectedSpot(root, value);

  return (
    <RadioGroup
      {...rest}
      ref={root}
      value={value}
      onValueChange={(next) => onValueChange(next as Value)}
      disabled={disabled}
      className={mergeClasses(
        "relative isolate inline-flex h-ui-control-sm max-w-full items-center gap-0.5 rounded-ui-md bg-ui-bg-sunken p-0.5 forced-colors:outline",
        className,
      )}
    >
      {spot && (
        <span
          aria-hidden
          style={{ width: spot.width, translate: spot.left }}
          className={cx(
            "absolute inset-y-0.5 left-0 -z-1 rounded-ui-sm bg-ui-bg-raised inset-ring inset-ring-ui-border-default forced-colors:outline forced-colors:-outline-offset-1",
            spot.slide &&
              "transition-[translate,width] duration-ui-normal ease-ui-standard motion-reduce:transition-none",
          )}
        />
      )}
      {options.map((option) => (
        <Segment
          key={option.value}
          {...option}
          selected={option.value === value}
          disabled={disabled || option.disabled}
          iconOnly={iconOnly}
        />
      ))}
    </RadioGroup>
  );
}

function Segment({
  value,
  label,
  icon: Icon,
  disabled,
  selected,
  iconOnly,
}: SegmentOption & { selected: boolean; iconOnly: boolean }) {
  return (
    <ChoiceItem render={<span className="contents" />}>
      <Tooltip label={label} disabled={!iconOnly}>
        <Radio.Root
          value={value}
          disabled={disabled}
          aria-label={label}
          data-selected={selected || undefined}
          nativeButton
          render={<button type="button" />}
          className={cx(
            "flex h-full min-w-0 grow items-center justify-center gap-1.5 rounded-ui-sm text-ui-md whitespace-nowrap transition-colors duration-ui-fast",
            iconOnly ? "px-2" : "px-3",
            focusInner,
            selected && "font-ui-medium",
            disabled
              ? "text-ui-text-disabled"
              : selected
                ? "text-ui-text-primary"
                : "text-ui-text-secondary hover:bg-ui-bg-hover",
          )}
        >
          {Icon && (
            <Icon
              size={16}
              className={cx("shrink-0", selected && !disabled && "text-ui-brand-text")}
            />
          )}
          {!iconOnly && <span className="truncate">{label}</span>}
        </Radio.Root>
      </Tooltip>
    </ChoiceItem>
  );
}
