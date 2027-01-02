"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { type Ref, useImperativeHandle, useRef } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import { FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import { canSlide, type SliderRange, sliderLeap, sliderSpots } from "../parts/slider-value.ts";
import { useFieldValue } from "@ui/base-web/field-value";

export type { SliderRange } from "../parts/slider-value.ts";

/** 写死的初始值不算类型：defaultValue={40} 收到的还是任意数字 */
type Plain<Value> = Value extends number ? number : SliderRange;

export type SliderProps<Value extends number | SliderRange> = Omit<
  FieldTexts,
  "labelTrailing" | "required"
> & {
  /** 传一个数是单值，传两个数是范围 */
  value?: Value;
  /** 自己记着值时的初始值，不写时停在最小值 */
  defaultValue?: Value;
  /** 拖动中每跨过一格触发一次 */
  onValueChange?: (value: Plain<Value>) => void;
  /** 松开或按完键才触发，用来保存、重新查询 */
  onValueCommitted?: (value: Plain<Value>) => void;
  min?: number;
  /** 不比 min 大、是 NaN 或 Infinity 时没有地方可拖，停在 min、变成禁用的样子，例如音频还没读出时长、直播 */
  max?: number;
  /** 每一格多大，要大于 0 */
  step?: number;
  /** 按翻页键、按住 Shift 按方向键一次走多远。不写时是全长的十分之一 */
  largeStep?: number;
  /** 数值怎么写，读屏也念它，例如 (value) => `${value}%` */
  formatValue?: (value: number) => string;
  /** 不显示数值：旁边已经有数字框时用 */
  hideValue?: boolean;
  disabled?: boolean;
  /** 交表单时的名字。范围会交两个同名的值 */
  name?: string;
  /** 第一个圆钮里的输入框 */
  ref?: Ref<HTMLInputElement>;
};

/**
 * 滑块 Slider：用来粗调，标题右边显示当前值。需要精确数值时，在右边配一个数字框。
 * 范围滑块只加粗鼠标所在的那个圆钮，拖过了头两个圆钮互换
 */
export function Slider<Value extends number | SliderRange>({
  value: controlled,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  largeStep = sliderLeap(min, max, step),
  formatValue = String,
  hideValue = false,
  disabled: off = false,
  name,
  ref,
  className,
  ...texts
}: SliderProps<Value>) {
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useFieldValue<number | SliderRange>(
    controlled,
    defaultValue ?? min,
    input,
  );
  const range = typeof value !== "number";
  const spots = sliderSpots(value, min, max);
  const stuck = !canSlide(min, max);
  const disabled = off || stuck;
  useImperativeHandle(ref, () => input.current as HTMLInputElement, [disabled]);
  return (
    <FieldFrame
      {...texts}
      disabled={disabled}
      gap={8}
      onLabelClick={() => input.current?.focus()}
      className={mergeClasses("group/slider", className)}
      labelTrailing={
        !hideValue && (
          // 读屏念圆钮自己的值，跳过它
          <span
            aria-hidden
            className={cx(
              "font-ui-number text-ui-sm",
              disabled
                ? "text-ui-text-disabled"
                : "text-ui-text-secondary group-has-data-dragging/slider:text-ui-brand-text in-[fieldset:disabled]:text-ui-text-disabled",
            )}
          >
            {spots.map(formatValue).join("–")}
          </span>
        )
      }
    >
      <BaseSlider.Root<number | readonly number[]>
        // 拖到一半被禁用时重新来过，不然 Base UI 会一直当成还在拖
        key={String(disabled)}
        value={range ? spots : (spots[0] ?? min)}
        onValueChange={(next) => {
          setValue(next as Value);
          onValueChange?.(next as Plain<Value>);
        }}
        onValueCommitted={(next) => onValueCommitted?.(next as Plain<Value>)}
        min={min}
        max={stuck ? min + step : max}
        step={step}
        largeStep={largeStep}
        name={name}
        disabled={disabled}
        thumbCollisionBehavior="swap"
        // 圆钮停在两头时也不超出轨道
        thumbAlignment="edge-client-only"
        className="in-[fieldset:disabled]:pointer-events-none"
      >
        <BaseSlider.Control className="group/track flex h-4 touch-none items-center select-none">
          <BaseSlider.Track className="h-1 w-full rounded-ui-full bg-(--ui-track-bg,var(--color-ui-bg-sunken)) forced-colors:bg-[GrayText]">
            <BaseSlider.Indicator
              className={cx(
                "rounded-ui-full",
                disabled
                  ? "bg-ui-border-default"
                  : "bg-ui-border-selected in-[fieldset:disabled]:bg-ui-border-default forced-colors:bg-[Highlight]",
              )}
            />
            {spots.map((_, index) => (
              <BaseSlider.Thumb
                // 圆钮不会增减，换位置时也还是这两个
                key={index}
                index={index}
                inputRef={index === 0 ? input : undefined}
                aria-label={range ? (index === 0 ? "最小值" : "最大值") : undefined}
                getAriaValueText={(_, now) => formatValue(now)}
                className={cx(
                  "group/thumb size-4 rounded-ui-full bg-ui-control-knob shadow-ui-sm transition-[border-width] duration-ui-fast",
                  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ui-border-focus",
                  disabled
                    ? "border border-ui-border-default"
                    : cx(
                        "border-2 border-ui-border-selected in-[fieldset:disabled]:border in-[fieldset:disabled]:border-ui-border-default",
                        // 拖动时焦点就在正在拖的那个上，另一个就算鼠标经过也不变
                        "group-not-data-dragging/track:hover:border-4 data-dragging:focus-within:border-4",
                        !range && "group-hover/track:border-4",
                      ),
                )}
              />
            ))}
          </BaseSlider.Track>
        </BaseSlider.Control>
      </BaseSlider.Root>
    </FieldFrame>
  );
}
