"use client";

import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { ChevronDown, ChevronUp, Minus, Plus } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { flushSync } from "react-dom";
import {
  fieldAside,
  fieldBox,
  fieldInput,
  type FieldSize,
  focusFieldInput,
} from "../parts/field-box.ts";
import { useFieldDisabled, useFieldError } from "../parts/form-item-context.ts";
import { cx, isComposing, layer, mergeClasses } from "../common/lib.ts";

export type NumberFieldProps = {
  /** 清空时是 null */
  value: number | null;
  /** 填的过程中就会触发；超出范围的，离开输入框或按回车时改成最近的边界 */
  onValueChange: (value: number | null) => void;
  /** 填完才触发：离开输入框、按回车、松开按钮，或按一次方向键。用来保存或重新查询 */
  onValueCommitted?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** 点一次箭头、按一次方向键加减多少。按住 Shift 是 10 */
  step?: number;
  /** 固定几位小数，填多了四舍五入。不传时和 step 一样，例如 step 是 0.5 就是 1 位 */
  decimals?: number;
  placeholder?: string;
  /** right 是数字靠右，一列上下对比时用 */
  align?: "left" | "right";
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** 没有放在表单项里时要写 */
  "aria-label"?: string;
  name?: string;
  /** 只用来排布，例如 w-40 */
  className?: string;
} & (
  | {
      /** stepper 右边带上下箭头 */
      type?: "stepper";
      /** 手机上的表单用 lg（40） */
      size?: Exclude<FieldSize, "sm">;
      /** 写在前面的文字，例如“¥” */
      prefix?: ReactNode;
    }
  | {
      /** unit 后面写单位，不带箭头 */
      type: "unit";
      size?: Exclude<FieldSize, "sm">;
      prefix?: ReactNode;
      /** 例如“元”“%” */
      unit: ReactNode;
    }
  | {
      /** inline 左右加减，宽固定 128，用在几个、几份这样的小数目上 */
      type: "inline";
    }
);

const decimalsOf = (step: number) => String(step).split(".")[1]?.length ?? 0;

/** 数字框 NumberField：数量、金额和比例用它。方向键加减，按住按钮会连续加减 */
export function NumberField(props: NumberFieldProps) {
  const {
    value,
    onValueChange,
    onValueCommitted,
    step = 1,
    decimals = decimalsOf(step),
    placeholder,
    align = "left",
    error,
    disabled: own,
    "aria-label": label,
    className,
    type = "stepper",
    min,
    max,
    required,
    name,
  } = props;
  const disabled = useFieldDisabled(own);
  const invalid = useFieldError(error);
  /** 聚焦以后改过没有 */
  const changed = useRef(false);
  const input = (
    <BaseNumberField.Input
      aria-label={label}
      aria-roledescription="数字框"
      aria-invalid={invalid || undefined}
      placeholder={placeholder}
      onFocus={() => {
        changed.current = false;
      }}
      onChange={() => {
        changed.current = true;
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || !changed.current || isComposing(event)) return;
        // 回车也算写完了：超出范围的、小数太多的当场改好，交出去的和框里写的才一样
        const { currentTarget } = event;
        flushSync(() => {
          currentTarget.blur();
          currentTarget.focus();
        });
      }}
      className={cx(
        fieldInput,
        "font-ui-number",
        type === "inline" ? "text-center" : align === "right" && "text-right",
      )}
    />
  );
  const prefix = "prefix" in props && props.prefix;
  const size = "size" in props ? props.size : undefined;
  return (
    <BaseNumberField.Root
      value={value}
      onValueChange={(next, details) => {
        // 只是经过、没有改：原来的小数位比显示的多，也不替人四舍五入
        if (details.reason === "input-blur" && !changed.current) return details.cancel();
        changed.current = true;
        onValueChange(next);
      }}
      onValueCommitted={onValueCommitted && ((next) => onValueCommitted(next))}
      min={min}
      max={max}
      step={step}
      required={required}
      name={name}
      // step 只管加减多少，不让浏览器拿它拦住表单
      inputRef={(node) => {
        if (node) node.step = "any";
      }}
      disabled={disabled}
      locale="zh-CN"
      format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }}
      className={mergeClasses("min-w-0", className)}
    >
      {type === "inline" ? (
        <BaseNumberField.Group
          onMouseDown={focusFieldInput}
          className={cx(
            "group/number isolate flex h-ui-control-sm w-32 cursor-text text-ui-md",
            fieldBox({ error: invalid, disabled }),
          )}
        >
          <BaseNumberField.Decrement aria-label="减少" className={cx(side, "rounded-l-ui-md")}>
            <Minus size={14} />
          </BaseNumberField.Decrement>
          {!disabled && <Line />}
          {input}
          {!disabled && <Line />}
          <BaseNumberField.Increment aria-label="增加" className={cx(side, "rounded-r-ui-md")}>
            <Plus size={14} />
          </BaseNumberField.Increment>
        </BaseNumberField.Group>
      ) : (
        <BaseNumberField.Group
          onMouseDown={focusFieldInput}
          className={cx(
            "group/number cursor-text",
            fieldBox({ size: size ?? "md", error: invalid, disabled }),
            type === "stepper" && "pr-1",
          )}
        >
          {prefix && <span className={fieldAside(disabled)}>{prefix}</span>}
          {input}
          {props.type === "unit" ? (
            <span className={fieldAside(disabled)}>{props.unit}</span>
          ) : (
            <span
              className={cx(
                "flex h-6 w-5 shrink-0 flex-col justify-center rounded-ui-sm transition-colors duration-ui-fast",
                !disabled &&
                  "group-focus-within/number:bg-ui-bg-page group-hover/number:bg-ui-bg-page",
              )}
            >
              <BaseNumberField.Increment
                aria-label="增加"
                className={cx(arrow, "after:-top-1 after:bottom-0")}
              >
                <ChevronUp size={12} />
              </BaseNumberField.Increment>
              <BaseNumberField.Decrement
                aria-label="减少"
                className={cx(arrow, "after:top-0 after:-bottom-1")}
              >
                <ChevronDown size={12} />
              </BaseNumberField.Decrement>
            </span>
          )}
        </BaseNumberField.Group>
      )}
    </BaseNumberField.Root>
  );
}

const button =
  "flex shrink-0 items-center justify-center text-ui-text-secondary data-disabled:text-ui-text-disabled";

/** 上下箭头各高 12，点按的范围往外扩到框的边上 */
const arrow = cx(
  button,
  "relative h-3 transition-colors duration-ui-fast after:absolute after:-inset-x-1 not-data-disabled:hover:text-ui-text-primary",
);

/** 左右的加减。到头了不能再点，就不叠悬停的颜色 */
const side = cx(
  button,
  layer,
  "w-(--height-ui-control-sm) not-data-disabled:hover:after:bg-ui-bg-hover",
);

/** 焦点描边粗 2，线让开它 */
const Line = () => (
  <span className="my-px w-px shrink-0 bg-ui-border-default group-focus-within/number:my-0.5 forced-colors:bg-[CanvasText]" />
);
