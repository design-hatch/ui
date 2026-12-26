"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { type ComponentProps, useRef } from "react";
import { cx, focusRing, layer } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";
import { switchMotion } from "@/components/ui/transitions";
import { useFieldValue } from "@/components/ui/use-field-value";

export type SwitchProps = Omit<
  ComponentProps<typeof BaseSwitch.Root>,
  "className" | "style" | "render" | "children" | "readOnly" | "ref"
> & {
  /** 正在保存，不能再点，焦点还在 */
  loading?: boolean;
  /** 只用来排布，例如 ml-auto */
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
  ...rest
}: SwitchProps) {
  const root = useRef<HTMLElement>(null);
  const [checked, setChecked] = useFieldValue(controlled, defaultChecked, root);
  return (
    <BaseSwitch.Root
      {...rest}
      ref={root}
      checked={checked}
      onCheckedChange={(next, details) => {
        onCheckedChange?.(next, details);
        if (!details.isCanceled) setChecked(next);
      }}
      disabled={disabled}
      readOnly={loading}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex h-7 w-12 shrink-0 items-center rounded-ui-full p-1 transition-colors duration-ui-fast",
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
          "flex size-5 items-center justify-center rounded-ui-full bg-ui-control-knob shadow-ui-sm data-checked:translate-x-5",
          switchMotion,
        )}
      >
        {loading && <Spinner size={16} tone={checked ? "brand" : "neutral"} />}
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  );
}
