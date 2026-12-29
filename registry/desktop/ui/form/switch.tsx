"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { type ComponentProps, useImperativeHandle, useRef } from "react";
import { cx, focusOuter, layer } from "@/components/ui/lib";
import { switchMotion } from "@/components/ui/parts/transitions";
import { useFieldValue } from "@/components/ui/parts/use-field-value";
import { Spinner } from "@/components/ui/spinner";

/** 开关上没有文字，两个里至少写一个，读屏才知道它管什么。放在设置项里时，用设置项给的名称 */
type Named =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

export type SwitchProps = Omit<
  ComponentProps<typeof BaseSwitch.Root>,
  "className" | "style" | "render" | "children" | "readOnly" | "aria-label" | "aria-labelledby"
> &
  Named & {
    /** 正在保存：整体变淡，滑块里转圈，不能再点，焦点还在 */
    loading?: boolean;
    /** 只用来排布，例如 ml-auto */
    className?: string;
  };

/** 开关 Switch：切换后立刻生效，不用再点保存。需要确认才生效的用复选 */
export function Switch({
  checked: controlled,
  defaultChecked = false,
  onCheckedChange,
  onKeyDown,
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
  return (
    <BaseSwitch.Root
      {...rest}
      inputRef={input}
      checked={checked}
      onCheckedChange={(next, details) => {
        onCheckedChange?.(next, details);
        if (!details.isCanceled) setChecked(next);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // 按住回车不放只算一次，不然会来回切
        if (!event.repeat) return;
        event.preventBaseUIHandler();
        // 浏览器自己的也要拦：回车每次重复都算点一下，空格会把页面往下滚
        if (event.key === "Enter" || event.key === " ") event.preventDefault();
      }}
      disabled={disabled}
      readOnly={loading}
      aria-busy={loading || undefined}
      // 用真的按钮：放在 <fieldset disabled> 里时，浏览器会一起禁用
      nativeButton
      render={<button type="button" />}
      className={cx(
        "inline-flex h-5 w-9 shrink-0 cursor-default items-center rounded-ui-full p-0.5 transition-colors duration-ui-fast forced-colors:border forced-colors:p-px",
        layer,
        // 点按的范围四周各扩 4
        "before:absolute before:-inset-1",
        focusOuter,
        disabled
          ? "bg-ui-bg-disabled"
          : cx(
              checked ? "bg-ui-brand-solid" : "bg-ui-control-off",
              // 放在 <fieldset disabled> 里
              "in-[fieldset:disabled]:bg-ui-bg-disabled",
              loading
                ? "opacity-70"
                : checked
                  ? "not-in-[fieldset:disabled]:hover:bg-ui-brand-solid-hover"
                  : "not-in-[fieldset:disabled]:hover:after:bg-ui-bg-pressed",
            ),
        className,
      )}
    >
      <BaseSwitch.Thumb
        className={cx(
          "flex size-4 items-center justify-center rounded-ui-full bg-ui-control-knob data-checked:translate-x-4 forced-colors:bg-[ButtonText]",
          switchMotion,
          disabled ? "opacity-70" : "in-[fieldset:disabled]:opacity-70",
        )}
      >
        {loading && !disabled && <Spinner size={16} tone={checked ? "brand" : "neutral"} />}
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  );
}
