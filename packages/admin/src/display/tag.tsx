"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cx, focusInner, type IconComponent, mergeClasses } from "../common/lib.ts";

export type TagTone = "neutral" | "brand" | "success" | "warning" | "error" | "info";

const SUBTLE: Record<TagTone, string> = {
  neutral: "bg-ui-bg-sunken text-ui-text-secondary",
  brand: "bg-ui-brand-muted text-ui-brand-text",
  success: "bg-ui-success-muted text-ui-success-text",
  warning: "bg-ui-warning-muted text-ui-warning-text",
  error: "bg-ui-error-muted text-ui-error-text",
  info: "bg-ui-info-muted text-ui-info-text",
};
const OUTLINE: Record<TagTone, string> = {
  neutral: "inset-ring-ui-border-default text-ui-text-secondary",
  brand: "inset-ring-ui-brand-border text-ui-brand-text",
  success: "inset-ring-ui-success-border text-ui-success-text",
  warning: "inset-ring-ui-warning-border text-ui-warning-text",
  error: "inset-ring-ui-error-border text-ui-error-text",
  info: "inset-ring-ui-info-border text-ui-info-text",
};

export type TagProps = {
  /** “进行中”用 info，不用 brand：品牌色只表示分类和位置 */
  tone?: TagTone;
  variant?: "subtle" | "outline";
  /** 表格里用 sm */
  size?: "md" | "sm";
  icon?: IconComponent;
  /** 传了就在后面出现移除的叉 */
  onRemove?: () => void;
  /** 读屏念的叉的名称，例如“移除设计组” */
  removeLabel?: string;
  /** 放在输入框、选择框里：叉不占 Tab，按下时不抢走焦点。键盘怎么移除由那个框负责 */
  inField?: boolean;
  /** 只是字变灰。叉由使用方不传 onRemove 去掉 */
  disabled?: boolean;
  children: ReactNode;
  className?: string;
};

/** 标签 Tag：标出分类和状态，一处最多放 3 个，多的收成“+N” */
export function Tag({
  tone = "neutral",
  variant = "subtle",
  size = "md",
  icon: Icon,
  onRemove,
  removeLabel = "移除",
  inField = false,
  disabled = false,
  children,
  className,
}: TagProps) {
  return (
    <span
      className={mergeClasses(
        "inline-flex max-w-full shrink-0 items-center gap-1 text-ui-xs font-ui-medium whitespace-nowrap forced-colors:outline forced-colors:-outline-offset-1",
        size === "md" ? "h-6 rounded-ui-md px-2" : "h-5 rounded-ui-sm px-1.5",
        disabled
          ? "bg-ui-bg-sunken text-ui-text-disabled"
          : variant === "subtle"
            ? SUBTLE[tone]
            : cx("bg-ui-bg-surface inset-ring", OUTLINE[tone]),
        className,
      )}
    >
      {Icon && <Icon size={12} className="shrink-0" />}
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          tabIndex={inField ? -1 : undefined}
          onMouseDown={inField ? (event) => event.preventDefault() : undefined}
          onClick={onRemove}
          className={cx("relative rounded-ui-xs after:absolute after:-inset-1.5", focusInner)}
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
}
