"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ReactNode, type Ref, useImperativeHandle, useRef } from "react";
import { cx, focusInner, type IconComponent, mergeClasses } from "../common/lib.ts";
import { ChoiceItem } from "../parts/choice-item.tsx";
import { slideMotion } from "../parts/transitions.ts";
import { useFieldValue } from "@ui/base-web/field-value";
import { selectedOf, useSelectedSpot } from "@ui/base-web/selected-spot";
import { Tooltip } from "../feedback/tooltip.tsx";

export type SegmentOption<Value extends string = string> = {
  value: Value;
  label: string;
  icon?: IconComponent;
  /** 文字后面，一般放 Badge */
  badge?: ReactNode;
  disabled?: boolean;
};

const LOOKS = {
  sunken: {
    box: "min-h-ui-control-sm rounded-ui-md bg-ui-bg-sunken ground-ui-sunken p-0.5",
    /** 选中的那块离上下边多远 */
    inset: "inset-y-0.5",
    mark: "bg-ui-bg-raised shadow-ui-sm",
    markOff: "bg-ui-bg-raised",
    /** 选中的那段里是什么底，写在字那一层上：底色是另外一块，滑过去的 */
    ground: "ground-ui-raised",
    text: "text-ui-text-primary",
    segment: "min-w-0 px-3",
  },
  elevated: {
    box: "min-h-ui-control-md rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-1 shadow-ui-sm",
    inset: "inset-y-1",
    mark: "bg-ui-brand-muted",
    markOff: "bg-ui-bg-disabled",
    ground: "ground-ui-picked",
    text: "text-ui-brand-text",
    segment: "min-w-14 px-3",
  },
} as const;

export type SegmentedControlProps<Value extends string> = {
  /** 读屏念的名称，说明切换的是什么，例如“外观” */
  label: string;
  /** 2 到 4 个，再多用选择框 */
  options: readonly SegmentOption<Value>[];
  /** 不改 value，底色不会动。几个选中的对象不一样时传 null，哪一段都不选中 */
  value?: NoInfer<Value> | null;
  /** 一开始选中哪个，不写时是第一个没禁用的。选中的那段后来没有了，也回到它 */
  defaultValue?: NoInfer<Value>;
  onValueChange?: (value: Value) => void;
  /** sunken 是凹陷的底，高 32；elevated 是白底加影子，高 40，和工具栏里的工具组一样高 */
  variant?: keyof typeof LOOKS;
  /** 只显示图标，名称用文字提示写出来 */
  iconOnly?: boolean;
  /** 放在表单里时写，提交时带上选中的 value */
  name?: string;
  disabled?: boolean;
  /** 只用来排布，例如 w-full。每一段一样宽 */
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** 分段按钮 SegmentedControl：在几个并列的视图或选项里切换，点了立即生效 */
export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  variant = "sunken",
  iconOnly = false,
  name,
  disabled = false,
  className,
  ref,
}: SegmentedControlProps<Value>) {
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useFieldValue<string | null | undefined>(
    value,
    defaultValue,
    input,
    (next) => {
      const kept = next === null ? null : selectedOf(options, next);
      for (const radio of root.current?.querySelectorAll("input") ?? [])
        radio.defaultChecked = radio.value === kept;
    },
  );
  const current = chosen === null ? null : selectedOf(options, chosen);
  const pick = (next: Value) => {
    setChosen(next);
    onValueChange?.(next);
  };
  const spot = useSelectedSpot(root, current);
  const look = LOOKS[variant];
  const mark = cx(
    "rounded-ui-md forced-colors:outline",
    disabled ? look.markOff : look.mark,
    "in-[fieldset:disabled]:shadow-none",
  );
  return (
    <RadioGroup
      ref={root}
      inputRef={input}
      aria-label={label}
      name={name}
      value={current}
      onValueChange={(next) => pick(next as Value)}
      disabled={disabled}
      className={mergeClasses(
        "relative isolate inline-grid max-w-full auto-cols-fr grid-flow-col forced-colors:outline",
        look.box,
        className,
      )}
    >
      {spot && (
        <span
          aria-hidden
          style={{ width: spot.width, translate: spot.left }}
          className={cx("absolute left-0 -z-1", look.inset, mark, spot.slide && slideMotion)}
        />
      )}
      {options.map((option) => {
        const { icon: Icon } = option;
        const selected = option.value === current;
        const segment = (
          <Radio.Root
            value={option.value}
            disabled={option.disabled}
            aria-label={option.label}
            // 用真的按钮：放在 <fieldset disabled> 里时，浏览器会一起禁用
            nativeButton
            render={<button type="button" />}
            data-selected={selected || undefined}
            // 外面的值不在选项里时画着第一段，点它也要告诉外面
            onClick={
              selected && typeof chosen === "string" && chosen !== current
                ? () => pick(option.value)
                : undefined
            }
            className={cx(
              "flex cursor-default items-center justify-center gap-1.5 rounded-ui-md text-ui-sm whitespace-nowrap transition-colors duration-ui-fast select-none",
              "in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:text-ui-text-disabled",
              iconOnly ? "min-w-(--height-ui-control-sm) px-2" : look.segment,
              focusInner,
              selected ? cx("font-ui-semibold", look.ground) : "font-ui-medium",
              disabled || option.disabled
                ? "text-ui-text-disabled"
                : selected
                  ? look.text
                  : "text-ui-text-secondary hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
              selected && !spot && mark,
            )}
          >
            {Icon && <Icon size={16} className="shrink-0" />}
            {!iconOnly && (
              // 先占住加粗后的宽度，换选中时每一段都不会变宽变窄
              <span
                data-text={option.label}
                className="truncate after:invisible after:block after:h-0 after:overflow-hidden after:font-ui-semibold after:content-[attr(data-text)]"
              >
                {option.label}
              </span>
            )}
            {option.badge}
          </Radio.Root>
        );
        return (
          <ChoiceItem key={option.value} render={<span className="contents" />}>
            {iconOnly ? <Tooltip label={option.label}>{segment}</Tooltip> : segment}
          </ChoiceItem>
        );
      })}
    </RadioGroup>
  );
}
