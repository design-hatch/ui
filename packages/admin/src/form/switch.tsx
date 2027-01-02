"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { useDisabled } from "../parts/disabled.ts";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { Spinner } from "../feedback/spinner.tsx";

const SIZES = {
  md: { track: "h-6 w-10", knob: "size-5 data-checked:translate-x-4" },
  sm: { track: "h-4 w-7", knob: "size-3 data-checked:translate-x-3" },
} as const;

export type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** 正在保存，不能再点。sm 放不下转圈，整体变淡 */
  loading?: boolean;
  disabled?: boolean;
  size?: keyof typeof SIZES;
  /** 没有放在表单项里时要写，例如“启用季度经营报表” */
  "aria-label"?: string;
  name?: string;
  className?: string;
};

/** 开关 Switch：改了立即生效的设置用它，要点保存才生效的用复选 */
export function Switch({
  checked,
  onCheckedChange,
  loading = false,
  disabled: own,
  size = "md",
  className,
  ...rest
}: SwitchProps) {
  const disabled = useDisabled(own);
  const { track, knob } = SIZES[size];
  return (
    <BaseSwitch.Root
      {...rest}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      readOnly={loading}
      aria-busy={loading || undefined}
      className={mergeClasses(
        "relative inline-flex shrink-0 items-center rounded-ui-full p-0.5 transition-colors duration-ui-normal forced-colors:border forced-colors:p-px",
        // 点按的范围上下各扩 4
        "after:absolute after:-inset-1",
        focusOuter,
        track,
        disabled
          ? cx(
              "forced-colors:border-[GrayText]",
              checked ? "bg-ui-brand-border" : "bg-ui-border-default",
            )
          : cx(
              checked ? "bg-ui-brand-solid" : "bg-ui-control-off",
              !loading && (checked ? "hover:bg-ui-brand-solid-hover" : "hover:bg-ui-border-strong"),
            ),
        loading && size === "sm" && "opacity-50",
        className,
      )}
    >
      <BaseSwitch.Thumb
        className={cx(
          "flex items-center justify-center rounded-ui-full bg-ui-control-knob transition-[translate] duration-ui-normal ease-ui-standard motion-reduce:transition-none",
          // 高对比度下圆钮涂满，里面有转圈时只描边
          loading && size === "md"
            ? "forced-colors:border"
            : disabled
              ? "forced-colors:bg-[GrayText]"
              : "forced-colors:bg-[ButtonText]",
          knob,
        )}
      >
        {loading && size === "md" && <Spinner size={16} tone={checked ? "brand" : "neutral"} />}
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  );
}
