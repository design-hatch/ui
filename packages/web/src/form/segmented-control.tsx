"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ReactNode, useRef } from "react";
import { cx, focusInner, mergeClasses } from "../common/lib.ts";
import { slideMotion } from "../parts/transitions.ts";
import { useFieldValue } from "@ui/base-web/field-value";
import { selectedOf, useSelectedSpot } from "@ui/base-web/selected-spot";

export type SegmentOption = {
  value: string;
  label: ReactNode;
  /** 跟在后面的，例如“省 20%”、一个数量。字小一号，颜色自己写，不能选时变灰 */
  badge?: ReactNode;
  disabled?: boolean;
};

export type SegmentedControlProps = {
  /** 读屏念的名称，说明切换的是什么，例如“付费周期” */
  label: string;
  /** 两到四个 */
  options: readonly SegmentOption[];
  /** 一开始选中哪个，不写时是第一个没禁用的。选中的那段后来没有了，也回到它 */
  defaultValue?: string;
  /** 要由外面决定选中哪个时才用。不改 value，底色不会动 */
  value?: string;
  onValueChange?: (value: string) => void;
  /** 放在表单里时写，提交时带上选中的 value */
  name?: string;
  /** 占满一行，每一段一样宽 */
  fill?: boolean;
  disabled?: boolean;
  /** 改最外层，例如 mx-auto、rounded-ui-xl */
  className?: string;
  classNames?: {
    /** 每一段：留白、圆角 */
    item?: string;
  };
};

/** 分段控件 SegmentedControl：在并列的视图之间切换，点了立即生效。切换后内容完全不同的用标签页 */
export function SegmentedControl({
  label,
  options,
  defaultValue,
  value,
  onValueChange,
  name,
  fill = false,
  disabled = false,
  className,
  classNames,
}: SegmentedControlProps) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useFieldValue(value, defaultValue, input, (next) => {
    const kept = selectedOf(options, next);
    for (const radio of root.current?.querySelectorAll("input") ?? []) {
      radio.defaultChecked = radio.value === kept;
    }
  });
  const current = selectedOf(options, chosen);
  const spot = useSelectedSpot(root, current);
  const mark =
    "rounded-ui-full bg-ui-bg-raised shadow-ui-sm forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1";
  return (
    <RadioGroup
      ref={root}
      inputRef={input}
      aria-label={label}
      name={name}
      value={current}
      onValueChange={(next: string) => {
        setChosen(next);
        onValueChange?.(next);
      }}
      disabled={disabled}
      className={mergeClasses(
        "relative isolate h-ui-control-lg max-w-full rounded-ui-full bg-ui-bg-sunken p-1 forced-colors:outline forced-colors:-outline-offset-1",
        fill ? "flex w-full" : "inline-flex",
        className,
      )}
    >
      {spot && (
        <span
          aria-hidden
          style={{ width: spot.width, translate: spot.left }}
          className={cx("absolute inset-y-1 left-0 -z-1", mark, spot.slide && slideMotion)}
        />
      )}
      {options.map((option) => {
        const selected = option.value === current;
        const off = disabled || option.disabled;
        return (
          <Radio.Root
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            nativeButton
            render={<button type="button" />}
            data-selected={selected || undefined}
            className={mergeClasses(
              "relative flex min-w-0 items-center justify-center gap-2 rounded-ui-full text-ui-lg whitespace-nowrap transition-colors duration-ui-fast pointer-coarse:before:absolute pointer-coarse:before:-inset-y-1 pointer-coarse:before:inset-x-0",
              // 段数多时手机上窄一点，四段在 320 宽也放得下。占满一行的再窄一点，四段都是三个字也放得下
              options.length > 2 ? cx(fill ? "px-2" : "px-3", "ui-tablet:px-5") : "px-5",
              fill && "flex-1 basis-0",
              focusInner,
              selected ? "font-ui-semibold" : "font-ui-medium",
              off
                ? "text-ui-text-disabled"
                : selected
                  ? "text-ui-text-primary"
                  : "text-ui-text-secondary hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
              selected && !spot && mark,
              classNames?.item,
            )}
          >
            <span className="truncate">{option.label}</span>
            {option.badge !== undefined && (
              <span className={cx("text-ui-sm font-ui-semibold", off && "**:text-inherit")}>
                {option.badge}
              </span>
            )}
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
}
