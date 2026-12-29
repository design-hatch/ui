"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChoiceItem } from "@/components/ui/parts/choice-item";
import { useFieldDisabled } from "@/components/ui/parts/form-item-context";
import { cx, focusInner, type IconComponent } from "@/components/ui/lib";
import { Tooltip } from "@/components/ui/tooltip";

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

type Spot = { value: string; left: number; width: number; slide: boolean };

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
  const [spot, setSpot] = useState<Spot | null>(null);

  // 底色只认外面传的 value：没有改 value，点了也不动。换了 value 才滑，宽度变了直接跟上
  const place = () =>
    setSpot((last) => {
      const item = root.current?.querySelector<HTMLElement>("[data-checked]");
      if (!item) return null;
      const { offsetLeft: left, offsetWidth: width } = item;
      if (last?.value === value && last.left === left && last.width === width) return last;
      return { value, left, width, slide: last !== null && last.value !== value };
    });
  useLayoutEffect(place);
  const latest = useRef(place);
  useEffect(() => {
    latest.current = place;
  });
  useEffect(() => {
    if (!root.current) return;
    const observer = new ResizeObserver(() => latest.current());
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  return (
    <RadioGroup
      {...rest}
      ref={root}
      value={value}
      onValueChange={(next) => onValueChange(next as Value)}
      disabled={disabled}
      className={cx(
        "relative isolate inline-flex h-8 max-w-full items-center gap-0.5 rounded-ui-md bg-ui-bg-sunken p-0.5 forced-colors:outline",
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
          nativeButton
          render={<button type="button" />}
          className={cx(
            "flex h-7 min-w-0 grow items-center justify-center gap-1.5 rounded-ui-sm text-ui-md whitespace-nowrap transition-colors duration-ui-fast",
            iconOnly ? "px-2" : "px-3",
            focusInner,
            selected && "font-medium",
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
