"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { isComposing } from "@ui/base-web/composing";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { cx, layer, lockedText, mergeClasses } from "../common/lib.ts";
import { type FieldBoxClassNames, FieldFrame, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox, fieldIcon, fieldInput, focusFieldInput } from "../parts/field-box.ts";
import { createNumberDraft } from "../parts/number-draft.ts";
import { useFieldValue } from "@ui/base-web/field-value";
import { useLeaveOnPress } from "../parts/use-leave-on-press.ts";
import { Tooltip } from "../feedback/tooltip.tsx";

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
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  /** 里面的 <input> */
  ref?: Ref<HTMLInputElement>;
};

export type NumberFieldProps = NumberProps &
  (
    | (FieldTexts & { compact?: false; classNames?: FieldBoxClassNames })
    | {
        /** 只剩一个框，位置不够时用：没有标题、说明和加减按钮，错误的原因写在文字提示里 */
        compact: true;
        /** 看不见，只给读屏念，例如“水平位置” */
        label: string;
        error?: ReactNode;
        className?: string;
        classNames?: Pick<FieldBoxClassNames, "box" | "input">;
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
    disabled = false,
    readOnly = false,
    name,
    ref,
    compact = false,
    error,
    className,
    classNames,
  } = props;
  // 看不见的输入框，表单认的是它
  const hidden = useRef<HTMLInputElement>(null);
  const [value, setValue] = useFieldValue(clean(controlled), clean(defaultValue) ?? null, hidden);
  const box = useRef<HTMLDivElement>(null);
  // 写了一半去按别的对象：先写完，再轮到换
  useLeaveOnPress(box);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  /** 停进来以后改过没有 */
  const changed = useRef(false);
  /** 切到别的应用去了，不是真的离开 */
  const away = useRef(false);
  /** 正在丢开写了一半的字，这时报上来的都不算 */
  const dropping = useRef(false);

  const [draft] = useState(createNumberDraft);
  const target = { change: onValueChange, commit: onValueCommitted, min, max, decimals };
  useLayoutEffect(() => {
    // 写了一半外面换了值：别人改了、表单重置、用键盘换了选中的对象。先替原来的写完，再换成新的值
    if (draft.replaced(value, target)) {
      draft.settle();
      changed.current = false;
      const { current } = input;
      if (!current || current !== document.activeElement) return;
      // 写的字由 Base UI 记着，让它以为离开过一次才会换。焦点其实没动，切到别的应用时也管用
      dropping.current = true;
      current.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
      dropping.current = false;
      current.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    } else if (disabled || readOnly) draft.settle();
  });
  // 还没离开就整个被拿掉了，例如按 Esc 关掉浮层：浏览器不会再报失去焦点
  useLayoutEffect(() => () => draft.settle(), [draft]);

  const group = (
    <BaseNumberField.Group
      ref={box}
      onMouseDown={focusFieldInput}
      onBlur={({ target }) => {
        // 只写了一个“-”就离开，Base UI 不算写完，框里却已经空了
        if (target === input.current && !away.current) draft.settle();
      }}
      className={mergeClasses(
        fieldBox({ error: Boolean(error), disabled, readOnly }),
        "min-h-ui-control-sm rounded-ui-md",
        compact ? "gap-2 px-2" : cx("gap-1 pl-3", readOnly ? "pr-3" : "pr-1"),
        classNames?.box,
      )}
    >
      {prefix && <span className={cx("text-ui-xs", fieldIcon(disabled))}>{prefix}</span>}
      <BaseNumberField.Input
        ref={input}
        aria-roledescription="数字框"
        placeholder={placeholder}
        onFocus={() => {
          if (!away.current) changed.current = false;
          away.current = false;
        }}
        onBlur={(event) => {
          if (dropping.current) return;
          // 切到别的应用，例如去抄一个数：写了一半的先留着，不改到范围里。这时它还是当前的元素
          away.current = !document.hasFocus() && document.activeElement === event.target;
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
        className={mergeClasses(
          "peer",
          fieldInput,
          "font-ui-number placeholder:font-ui-sans",
          classNames?.input,
        )}
      />
      {unit && (
        <span className={cx("text-ui-xs peer-focus:text-ui-text-tertiary", fieldIcon(disabled))}>
          {unit}
        </span>
      )}
      {!compact && !readOnly && (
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
        const leaving = details.reason === "input-blur";
        if (dropping.current || (leaving && !changed.current)) return details.cancel();
        changed.current = true;
        setValue(next);
        draft.change(next, target, leaving);
      }}
      onValueCommitted={(next) => draft.commit(next)}
      min={min}
      max={max}
      step={step}
      // 默认按住 Alt 一次走 0.1，这里和平时一样
      smallStep={step}
      largeStep={step * 10}
      required={!compact && "required" in props && props.required}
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
      {group}
    </BaseNumberField.Root>
  );

  if (!props.compact) {
    const { label, hideLabel, labelTrailing, description, required } = props;
    return (
      <FieldFrame
        label={label}
        hideLabel={hideLabel}
        labelTrailing={labelTrailing}
        description={description}
        error={error}
        required={required}
        disabled={disabled}
        className={className}
        classNames={props.classNames}
      >
        {field}
      </FieldFrame>
    );
  }
  return (
    <BaseField.Root
      disabled={disabled}
      invalid={Boolean(error)}
      className={mergeClasses("relative min-w-0", className)}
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
  "flex h-ui-control-xs w-(--height-ui-control-xs) cursor-default items-center justify-center rounded-ui-md",
  "text-ui-text-secondary data-disabled:text-ui-text-disabled",
  lockedText,
  layer,
  "not-data-disabled:hover:after:bg-ui-bg-hover not-data-disabled:active:after:bg-ui-bg-pressed",
);
