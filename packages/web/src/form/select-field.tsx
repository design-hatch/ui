"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { type Ref, useId, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { FieldFrame, type FieldClassNames, type FieldTexts } from "../parts/field-frame.tsx";
import { fieldBox, fieldIcon } from "../parts/field-box.ts";
import { cx, focusInner, layer, mergeClasses } from "../common/lib.ts";
import { popMotion } from "../parts/transitions.ts";
import { useFieldValue } from "@ui/base-web/field-value";

export type SelectOption<Value extends string = string> = {
  value: Value;
  label: string;
  disabled?: boolean;
};

export type SelectFieldProps<Value extends string> = FieldTexts & {
  options: readonly SelectOption<Value>[];
  /** 没有选时是 null */
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value) => void;
  placeholder?: string;
  required?: boolean;
  /** 表单自己检查、不写红色星号时，用它告诉读屏这一项必填 */
  "aria-required"?: boolean;
  disabled?: boolean;
  name?: string;
  autoComplete?: string;
  /** 只能用来把焦点移进来，例如提交后停到第一个出错的地方 */
  ref?: Ref<{ focus: () => void }>;
  classNames?: Omit<FieldClassNames, "input"> & SelectPanelClassNames;
};

type SelectPanelClassNames = {
  /** 点开的面板：圆角、最高多少 */
  panel?: string;
  /** 面板里的一行 */
  option?: string;
};

const BOX = "h-ui-field w-full rounded-ui-xl text-left text-ui-lg";

/** 占位那一项的值不能和选项重复：“全部”这类选项的值可能就是空的 */
function unusedValue(options: readonly SelectOption[]) {
  let value = "";
  while (options.some((option) => option.value === value)) value += "-";
  return value;
}

/**
 * 下拉选择 SelectField，点开的面板 SelectPanel 也在这里。选项较多，或表单里位置紧张时用。
 * 手机上用系统自带的选择器，其他时候打开面板。可以受控，也可以只写 name 放进 <form>
 */
export function SelectField<Value extends string>({
  label,
  hideLabel,
  description,
  error,
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = "请选择",
  required,
  "aria-required": ariaRequired = required,
  disabled,
  name,
  autoComplete,
  className,
  classNames,
  ref,
}: SelectFieldProps<Value>) {
  const id = useId();
  const labelId = `${id}-label`;
  const messageId = `${id}-message`;
  const trigger = useRef<HTMLButtonElement>(null);
  const native = useRef<HTMLSelectElement>(null);
  // 两个里只显示一个，藏起来的那个 focus() 不起作用
  const focus = () => {
    trigger.current?.focus();
    native.current?.focus();
  };
  useImperativeHandle(ref, () => ({ focus }), []);

  const blank = unusedValue(options);
  const [chosen, setChosen] = useFieldValue<Value | null>(value, defaultValue, trigger, (next) => {
    const kept = options.some((option) => option.value === next) ? next : blank;
    for (const option of native.current?.querySelectorAll("option") ?? []) {
      option.defaultSelected = option.value === kept;
    }
  });
  const change = (next: Value | null) => {
    if (next === null) return;
    setChosen(next);
    onValueChange?.(next);
  };
  // 选项换掉后，原来选的可能不在里面了，这时算没有选
  const selected = options.find((option) => option.value === chosen);
  const invalid = Boolean(error);
  const empty = !selected;

  // 脚本接上之前，访客可能已经在系统选择器里选了
  useLayoutEffect(() => {
    const picked = options.find((option) => option.value === native.current?.value);
    if (picked && picked !== selected) change(picked.value);
  }, []);

  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      labelId={labelId}
      messageId={messageId}
      onLabelClick={() => native.current?.focus()}
      className={className}
      classNames={classNames}
    >
      <div
        className="relative"
        // 必填没选就提交时，浏览器会聚焦到用来提交的隐藏输入框，手机上要转到系统选择器，不然会弹出键盘
        onFocus={(event) => {
          if (event.target instanceof HTMLInputElement) native.current?.focus();
        }}
      >
        <Select.Root<Value>
          items={options}
          value={selected?.value ?? null}
          onValueChange={change}
          modal={false}
          required={required}
          disabled={disabled}
          name={name}
          autoComplete={autoComplete}
        >
          <Select.Trigger
            ref={trigger}
            aria-required={ariaRequired || undefined}
            className={mergeClasses(
              "group/trigger flex items-center gap-2 px-4 max-ui-tablet:pointer-coarse:hidden",
              BOX,
              fieldBox({ error: invalid, disabled, empty, focus: "trigger" }),
              classNames?.box,
            )}
          >
            <span className="min-w-0 flex-1 truncate">{selected?.label ?? placeholder}</span>
            <span className={cx("shrink-0", fieldIcon(disabled))}>
              <ChevronDown size={20} className="group-data-popup-open/trigger:hidden" />
              <ChevronUp size={20} className="hidden group-data-popup-open/trigger:block" />
            </span>
          </Select.Trigger>
          <SelectPanel options={options} labelId={labelId} classNames={classNames} />
        </Select.Root>

        {/* 手机上的系统选择器。提交的值由上面那个带，这里不写 name */}
        <div className="relative hidden max-ui-tablet:pointer-coarse:block">
          <select
            ref={native}
            value={selected?.value ?? blank}
            onChange={(event) => change(event.target.value as Value)}
            disabled={disabled}
            autoComplete={autoComplete}
            aria-labelledby={labelId}
            aria-describedby={error || description ? messageId : undefined}
            aria-invalid={invalid || undefined}
            aria-required={ariaRequired || undefined}
            className={mergeClasses(
              "appearance-none truncate pr-11 pl-4",
              BOX,
              fieldBox({ error: invalid, disabled, empty, focus: "self" }),
              classNames?.box,
            )}
          >
            <option value={blank} disabled>
              {placeholder}
            </option>
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={20}
            className={cx(
              "pointer-events-none absolute top-1/2 right-4 -translate-y-1/2",
              fieldIcon(disabled),
            )}
          />
        </div>
      </div>
    </FieldFrame>
  );
}

type SelectPanelProps = {
  options: readonly SelectOption[];
  labelId: string;
  classNames?: SelectPanelClassNames;
};

/** 选择面板 SelectPanel：和输入区左右对齐。最多露出 8 行多一点，再多就滚动；屏幕放不下时跟着变矮 */
function SelectPanel({ options, labelId, classNames }: SelectPanelProps) {
  return (
    <Select.Portal>
      <Select.Positioner
        alignItemWithTrigger={false}
        align="start"
        sideOffset={8}
        collisionPadding={8}
        className="z-50"
      >
        <Select.Popup
          className={mergeClasses(
            "flex max-h-[min(24rem,var(--available-height))] w-(--anchor-width) flex-col overflow-hidden rounded-ui-2xl ground-ui-raised bg-ui-bg-raised shadow-ui-lg outline-none forced-colors:border",
            popMotion,
            classNames?.panel,
          )}
        >
          <Select.List
            aria-labelledby={labelId}
            className="relative flex flex-col gap-0.5 overflow-y-auto overscroll-contain p-2"
          >
            {options.map(({ value, label, disabled }) => (
              <Select.Item
                key={value}
                value={value}
                label={label}
                disabled={disabled}
                className={mergeClasses(
                  "flex min-h-11 shrink-0 items-center gap-2 rounded-ui-lg px-3 py-2.5 text-ui-lg select-none",
                  layer,
                  "data-highlighted:after:bg-ui-bg-hover",
                  "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2",
                  "data-selected:bg-ui-brand-muted data-selected:font-ui-medium data-selected:text-ui-brand-text",
                  disabled ? "text-ui-text-disabled" : "cursor-pointer text-ui-text-primary",
                  focusInner,
                  classNames?.option,
                )}
              >
                <Select.ItemText className="min-w-0 flex-1 wrap-anywhere">{label}</Select.ItemText>
                <Select.ItemIndicator className="shrink-0">
                  <Check size={20} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  );
}
