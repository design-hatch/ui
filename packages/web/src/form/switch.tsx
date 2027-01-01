"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { type ComponentProps, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { cx, focusRing, layer, mergeClasses } from "../common/lib.ts";
import { Spinner } from "../feedback/spinner.tsx";
import { switchMotion } from "../parts/transitions.ts";
import { useFieldValue } from "@ui/base-web/field-value";

export type SwitchProps = Omit<
  ComponentProps<typeof BaseSwitch.Root>,
  "className" | "style" | "render" | "children" | "readOnly"
> & {
  /** 正在保存，不能再点，焦点还在 */
  loading?: boolean;
  /** 例如 ml-auto */
  className?: string;
};

/**
 * 开关 Switch：打开就立即生效，不用再点保存。提交后才生效的用复选 Checkbox。
 * 文字写在旁边：用 aria-labelledby 指向它，或者把它们一起放进 <label>；旁边没有文字时传 aria-label
 */
export function Switch({
  checked: controlled,
  defaultChecked = false,
  onCheckedChange,
  loading = false,
  disabled = false,
  className,
  inputRef,
  ...rest
}: SwitchProps) {
  // 看不见的复选框，表单认的是它
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(inputRef, () => input.current as HTMLInputElement, []);
  const [checked, setChecked] = useFieldValue(controlled, defaultChecked, input, (on) => {
    if (input.current) input.current.defaultChecked = on;
  });
  // 脚本接上之前，点旁边的文字已经能切换那个复选框。只用来提交时照它的，
  // 要靠 onCheckedChange 生效的退回去，不然看着打开了，其实没有生效
  useLayoutEffect(() => {
    const box = input.current;
    if (!box || box.checked === checked) return;
    if (controlled === undefined && !onCheckedChange) setChecked(box.checked);
    else box.checked = checked;
  }, []);
  return (
    <BaseSwitch.Root
      {...rest}
      inputRef={input}
      checked={checked}
      onCheckedChange={(next, details) => {
        // <fieldset disabled> 禁用的是那个复选框，管不到外面看得见的这层
        if (input.current?.matches(":disabled")) return details.cancel();
        onCheckedChange?.(next, details);
        if (!details.isCanceled) setChecked(next);
      }}
      disabled={disabled}
      readOnly={loading}
      aria-busy={loading || undefined}
      className={mergeClasses(
        "inline-flex h-7 w-12 shrink-0 items-center rounded-ui-full p-1 transition-colors duration-ui-fast forced-colors:border forced-colors:p-[3px]",
        layer,
        // 点按的范围上下各扩 8，凑够 44
        "before:absolute before:inset-x-0 before:-inset-y-2",
        checked ? "bg-ui-brand-solid" : "bg-ui-control-off",
        disabled && "opacity-40",
        !disabled &&
          !loading &&
          cx(
            "cursor-pointer",
            checked ? "hover:bg-ui-brand-solid-hover" : "hover:after:bg-ui-bg-hover",
          ),
        focusRing,
        className,
      )}
    >
      <BaseSwitch.Thumb
        className={cx(
          "flex size-5 items-center justify-center rounded-ui-full ground-ui-surface bg-ui-control-knob shadow-ui-sm data-checked:translate-x-5",
          // 高对比度下圆钮涂满，里面有转圈时只描边
          loading ? "forced-colors:border" : "forced-colors:bg-[ButtonText]",
          switchMotion,
        )}
      >
        {loading && <Spinner size={16} tone={checked ? "brand" : "neutral"} />}
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  );
}
