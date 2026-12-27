"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode, type Ref, useRef } from "react";
import { flushSync } from "react-dom";
import { cx, isComposing, layer, lockedText } from "@/components/ui/lib";
import { Field, type FieldTexts } from "@/components/ui/parts/field";
import {
  fieldBox,
  fieldIcon,
  fieldInput,
  focusFieldInput,
  type Surface,
} from "@/components/ui/parts/field-box";
import { useFieldValue } from "@/components/ui/parts/use-field-value";
import { Tooltip } from "@/components/ui/tooltip";

type NumberProps = {
  /** 空着时是 null */
  value?: number | null;
  defaultValue?: number | null;
  /** 写的过程中就会触发 */
  onValueChange?: (value: number | null) => void;
  /** 写完才触发：离开输入框、按回车、松开加减按钮，或按一次方向键。用来保存 */
  onValueCommitted?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** 点一次、按一次 ↑↓ 加减多少，按住 Shift 是十倍 */
  step?: number;
  /** 最多几位小数，写多了四舍五入。不传时和 step 一样，例如 step 是 0.5 就是 1 位 */
  decimals?: number;
  /** 空着时显示的字，例如“自动”“多个值” */
  placeholder?: string;
  /** 写在前面的一个字，例如“X” */
  prefix?: ReactNode;
  /** 写在后面的单位，例如“px”“%” */
  unit?: ReactNode;
  on?: Surface;
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  /** 里面的 <input> */
  ref?: Ref<HTMLInputElement>;
};

export type NumberFieldProps = NumberProps &
  (
    | (FieldTexts & { plain?: false })
    | {
        /** 位置不够时用，例如属性面板的一行：不带标题、说明和加减按钮，错误的原因写在文字提示里 */
        plain: true;
        /** 看不见，只给读屏念，例如“水平位置” */
        label: string;
        error?: ReactNode;
        className?: string;
      }
  );

const decimalsOf = (step: number) => String(step).split(".")[1]?.length ?? 0;
/** 算出来的 NaN、无穷大当作没有 */
const clean = (value: number | null | undefined) =>
  value == null || Number.isFinite(value) ? value : null;

/**
 * 数字框 NumberField：直接写，或者点按钮、按 ↑↓ 加减，Home、End 到最小、最大。
 * 写的时候不拦，回车或离开时才改到范围里，所以范围要写在说明里，例如“1 到 200”
 */
export function NumberField(props: NumberFieldProps) {
  const {
    value: controlled,
    defaultValue = null,
    onValueChange,
    onValueCommitted,
    min,
    max,
    step = 1,
    decimals = decimalsOf(step),
    placeholder,
    prefix,
    unit,
    on,
    disabled = false,
    readOnly = false,
    name,
    ref,
    plain = false,
    error,
    className,
  } = props;
  // 看不见的输入框，表单认的是它
  const hidden = useRef<HTMLInputElement>(null);
  const [value, setValue] = useFieldValue(clean(controlled), clean(defaultValue) ?? null, hidden);
  /** 停进来以后改过没有 */
  const changed = useRef(false);
  /** 切到别的应用去了，不是真的离开 */
  const away = useRef(false);

  const box = (
    <BaseNumberField.Group
      onMouseDown={focusFieldInput}
      className={cx(
        fieldBox({ on, error: Boolean(error), disabled, readOnly }),
        "min-h-8 rounded-ui-md",
        plain ? "gap-2 px-2" : cx("gap-1 pl-3", readOnly ? "pr-3" : "pr-1"),
      )}
    >
      {prefix && <span className={cx("text-ui-xs", fieldIcon(disabled))}>{prefix}</span>}
      <BaseNumberField.Input
        ref={ref}
        aria-roledescription="数字框"
        placeholder={placeholder}
        onFocus={() => {
          if (!away.current) changed.current = false;
          away.current = false;
        }}
        onBlur={(event) => {
          // 切到别的应用，例如去抄一个数：写了一半的先留着，不改到范围里
          away.current = !document.hasFocus();
          if (away.current) event.preventBaseUIHandler();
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
        className={cx("peer", fieldInput(), "font-ui-number placeholder:font-ui-sans")}
      />
      {unit && (
        <span className={cx("text-ui-xs peer-focus:text-ui-text-tertiary", fieldIcon(disabled))}>
          {unit}
        </span>
      )}
      {!plain && !readOnly && (
        <span className="flex shrink-0">
          <BaseNumberField.Decrement aria-label="减少" className={stepButton}>
            <ChevronDown size={16} />
          </BaseNumberField.Decrement>
          <BaseNumberField.Increment aria-label="增加" className={stepButton}>
            <ChevronUp size={16} />
          </BaseNumberField.Increment>
        </span>
      )}
    </BaseNumberField.Group>
  );

  const field = (
    <BaseNumberField.Root
      value={value}
      onValueChange={(next, details) => {
        // 只是经过、没有改：原来的小数位比显示的多，也不替人四舍五入
        if (details.reason === "input-blur" && !changed.current) return details.cancel();
        changed.current = true;
        setValue(next);
        onValueChange?.(next);
      }}
      onValueCommitted={(next) => onValueCommitted?.(next)}
      min={min}
      max={max}
      step={step}
      // 默认按住 Alt 一次走 0.1，这里和平时一样
      smallStep={step}
      largeStep={step * 10}
      required={!plain && "required" in props && props.required}
      readOnly={readOnly}
      disabled={disabled}
      name={name}
      // step 只管加减多少，不让浏览器拿它拦住表单
      inputRef={(node) => {
        hidden.current = node;
        if (node) node.step = "any";
      }}
      locale="zh-CN"
      format={{ maximumFractionDigits: decimals, useGrouping: false }}
      // 看不见的输入框相对它定位，不然会把外面撑出滚动条
      className="relative min-w-0"
    >
      {box}
    </BaseNumberField.Root>
  );

  if (!props.plain) {
    const { label, labelHidden, labelEnd, description, required } = props;
    return (
      <Field
        label={label}
        labelHidden={labelHidden}
        labelEnd={labelEnd}
        description={description}
        error={error}
        required={required}
        disabled={disabled}
        className={className}
      >
        {field}
      </Field>
    );
  }
  return (
    <BaseField.Root
      disabled={disabled}
      invalid={Boolean(error)}
      className={cx("relative min-w-0", className)}
    >
      <BaseField.Label className="sr-only">{props.label}</BaseField.Label>
      <Tooltip label={error} wrap disabled={!error}>
        <div>{field}</div>
      </Tooltip>
      {/* 文字提示读屏念不到，另写一份 */}
      <div aria-live="polite" className="sr-only">
        {error && <BaseField.Error match>{error}</BaseField.Error>}
      </div>
    </BaseField.Root>
  );
}

const stepButton = cx(
  "flex size-6 cursor-default items-center justify-center rounded-ui-md",
  "text-ui-text-secondary data-disabled:text-ui-text-disabled",
  lockedText,
  layer,
  "not-data-disabled:hover:after:bg-ui-bg-hover not-data-disabled:active:after:bg-ui-bg-pressed",
);
