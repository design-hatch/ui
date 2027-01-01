"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useFieldDisabled } from "../parts/form-item-context.ts";
import { cx, mergeClasses } from "../common/lib.ts";

/** 范围：最小值和最大值 */
export type SliderRange = readonly [number, number];

export type SliderProps<Value extends number | SliderRange> = {
  /** 传一个数是单值，传两个数是范围 */
  value: Value;
  /** 拖动中每跨过一格触发一次 */
  onValueChange: (value: Value) => void;
  /** 松开或按完键才触发，用来保存或重新查询 */
  onValueCommitted?: (value: Value) => void;
  min?: number;
  max?: number;
  /** 每一格多大。按住 Shift 再按方向键，一次走 10 */
  step?: number;
  /** 气泡里怎么写当前值，读屏也念它，例如 (value) => `${value}%` */
  formatValue?: (value: number) => string;
  disabled?: boolean;
  /** 没有放在表单项里时要写 */
  "aria-label"?: string;
  name?: string;
  /** 只用来排布，例如 w-60 */
  className?: string;
};

/**
 * 滑块 Slider：不需要精确数值时用，需要精确时在右边配一个数字框。
 * 停在圆钮上、拖动和用键盘时，上面显示当前值。圆钮的中心对着两头，拖到头时会露出去 8
 */
export function Slider<Value extends number | SliderRange>({
  value,
  onValueChange,
  onValueCommitted,
  formatValue = String,
  disabled: own,
  "aria-label": label,
  className,
  ...rest
}: SliderProps<Value>) {
  const disabled = useFieldDisabled(own);
  const range = typeof value !== "number";
  const values: readonly number[] = range ? value : [value];
  return (
    <BaseSlider.Root<number | readonly number[]>
      {...rest}
      value={value}
      onValueChange={(next) => onValueChange(next as Value)}
      onValueCommitted={onValueCommitted && ((next) => onValueCommitted(next as Value))}
      disabled={disabled}
      // 两个圆钮拖过了头就互换，不会推着另一个走
      thumbCollisionBehavior="swap"
      aria-label={range ? label : undefined}
      className={mergeClasses("min-w-0", className)}
    >
      <BaseSlider.Control className="group/slider flex h-6 touch-none items-center select-none">
        <BaseSlider.Track className="h-1 w-full rounded-ui-full bg-ui-border-default forced-colors:bg-[GrayText]">
          <BaseSlider.Indicator
            className={cx(
              "rounded-ui-full",
              disabled
                ? "bg-ui-control-off forced-colors:bg-[GrayText]"
                : "bg-ui-border-selected forced-colors:bg-[Highlight]",
            )}
          />
          {values.map((current, index) => (
            <BaseSlider.Thumb
              key={index}
              index={index}
              aria-label={range ? (index === 0 ? "最小值" : "最大值") : label}
              getAriaValueText={(_, now) => formatValue(now)}
              className={cx(
                "group/thumb size-4 rounded-ui-full bg-ui-control-knob inset-ring-2 transition-shadow duration-ui-fast forced-colors:border-2",
                "has-focus-visible:outline-2 has-focus-visible:outline-ui-border-focus",
                disabled
                  ? "inset-ring-ui-control-off forced-colors:border-[GrayText]"
                  : "inset-ring-ui-border-selected group-hover/slider:not-data-dragging:inset-ring-ui-brand-solid-hover",
              )}
            >
              {!disabled && <Current>{formatValue(current)}</Current>}
            </BaseSlider.Thumb>
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

/** 圆钮上面的当前值。读屏念圆钮自己的值，跳过它 */
const Current = ({ children }: { children: string }) => (
  <span
    aria-hidden
    className={cx(
      "pointer-events-none absolute bottom-full left-1/2 mb-2 flex h-7 -translate-x-1/2 items-center rounded-ui-md bg-ui-bg-inverse px-3 font-ui-number text-ui-xs font-ui-medium whitespace-nowrap text-ui-text-inverse forced-colors:border",
      "opacity-0 transition-[opacity,translate] duration-ui-fast ease-ui-enter motion-safe:translate-y-1",
      // 拖动时焦点就在正在拖的那个上
      "group-hover/thumb:translate-y-0 group-hover/thumb:opacity-100",
      "group-has-focus-visible/thumb:translate-y-0 group-has-focus-visible/thumb:opacity-100",
      "group-data-dragging/thumb:group-focus-within/thumb:translate-y-0 group-data-dragging/thumb:group-focus-within/thumb:opacity-100",
    )}
  >
    {children}
  </span>
);
