import type { MouseEvent } from "react";
import { cx } from "../common/lib.ts";

export type FieldSize = "md" | "sm" | "lg";

const SIZES: Record<FieldSize, string> = {
  md: "min-h-ui-control-sm px-3 text-ui-md",
  sm: "min-h-ui-control-xs px-2 text-ui-xs",
  lg: "min-h-ui-control-md px-3 text-ui-md",
};

type FieldLook = {
  size?: FieldSize;
  error?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** 外框自己就是按钮，点开一个面板，例如下拉选择。用鼠标选完后不留着焦点描边 */
  trigger?: boolean;
};

/** 输入框、选择框共用的外框。描边用 inset-ring，不占位置，里面的留白和设计稿一样从外沿算起 */
export function fieldBox({ size, error, disabled, readOnly, trigger }: FieldLook) {
  return cx(
    "rounded-ui-md forced-colors:outline forced-colors:-outline-offset-1",
    size && cx("flex min-w-0 items-center gap-2", SIZES[size]),
    // 在哪种底上都是自己的底色，里面的标签、徽标按它来
    readOnly && !disabled ? "ground-ui-sunken" : "ground-ui-surface",
    disabled
      ? "bg-ui-bg-disabled text-ui-text-disabled"
      : readOnly
        ? "bg-ui-bg-sunken text-ui-text-primary"
        : cx(
            "bg-ui-bg-surface text-ui-text-primary inset-ring transition-shadow duration-ui-fast",
            error
              ? "inset-ring-ui-error-solid"
              : "inset-ring-ui-border-default hover:inset-ring-ui-brand-border",
          ),
    !disabled &&
      (trigger
        ? cx(
            "outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ui-border-focus! data-popup-open:inset-ring-2 data-popup-open:inset-ring-ui-border-focus!",
            "forced-colors:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2 forced-colors:data-popup-open:outline-2 forced-colors:data-popup-open:-outline-offset-2",
          )
        : cx(
            "focus-within:inset-ring-2 focus-within:inset-ring-ui-border-focus!",
            "forced-colors:focus-within:outline-2 forced-colors:focus-within:-outline-offset-2",
          )),
  );
}

/** 框里的图标和前后缀 */
export const fieldAside = (disabled?: boolean) =>
  cx("shrink-0", disabled ? "text-ui-text-disabled" : "text-ui-text-secondary");

/** 框里的输入框 */
export const fieldInput =
  "min-w-0 flex-1 bg-transparent outline-none placeholder:text-ui-text-tertiary disabled:placeholder:text-ui-text-disabled";

/** 写在外框的 onMouseDown 上：点到图标、前后缀和留白，也算点输入框。点到框里的按钮不算 */
export function focusFieldInput(event: MouseEvent<HTMLElement>) {
  if ((event.target as Element).closest("input, button")) return;
  event.preventDefault();
  event.currentTarget.querySelector("input")?.focus();
}
