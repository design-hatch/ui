"use client";

import { X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { ActionTarget, type Target } from "@/components/ui/action-target";
import { useFocusReturn } from "@/components/ui/focus-return";
import { cx, focusOuter } from "@/components/ui/lib";
import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";

const TONES: Record<StatusTone, string> = {
  info: "bg-ui-info-subtle inset-ring-ui-info-border",
  success: "bg-ui-success-subtle inset-ring-ui-success-border",
  warning: "bg-ui-warning-subtle inset-ring-ui-warning-border",
  error: "bg-ui-error-subtle inset-ring-ui-error-border",
};

export type BannerProps = {
  tone?: StatusTone;
  /** 里面能放按钮和链接，例如点了跳到出错的那一项 */
  title: ReactNode;
  /** 写影响什么、怎么办。有它时标题加粗 */
  description?: ReactNode;
  /** 一个能解决问题的操作，写动作，例如“续费” */
  action?: Target & { label: string };
  /** 传了才有关闭，点了由页面把横幅拿掉。必须处理的不给关 */
  onClose?: () => void;
  className?: string;
};

/** 横幅 Banner：放在页面内容最上方，问题解决前一直在。只影响一块内容时，放进那块内容里 */
export function Banner({
  tone = "info",
  title,
  description,
  action,
  onClose,
  className,
}: BannerProps) {
  const box = useRef<HTMLDivElement>(null);
  const focus = useFocusReturn(box);
  return (
    <div
      ref={box}
      {...focus}
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cx(
        "flex gap-2 rounded-ui-md inset-ring forced-colors:border",
        description ? "p-3" : "items-center px-3 py-2",
        TONES[tone],
        className,
      )}
    >
      <StatusIcon tone={tone} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p
          className={cx(
            "text-ui-md break-words text-ui-text-primary",
            !!description && "font-semibold",
          )}
        >
          {title}
        </p>
        {description && (
          <p className="text-ui-sm break-words text-ui-text-secondary">{description}</p>
        )}
      </div>
      {action && (
        <ActionTarget
          href={action.href}
          renderLink={action.renderLink}
          onClick={action.onClick}
          className={cx(
            "h-fit shrink-0 rounded-ui-xs text-ui-md font-medium text-ui-brand-text underline-offset-4 hover:underline",
            focusOuter,
          )}
        >
          {action.label}
        </ActionTarget>
      )}
      {onClose && (
        <button
          type="button"
          aria-label="关闭"
          onClick={onClose}
          className={cx(
            // 图标只有 16，点按的范围往外扩 6
            "relative h-fit shrink-0 rounded-ui-xs text-ui-text-secondary transition-colors duration-ui-fast after:absolute after:-inset-1.5 hover:text-ui-text-primary",
            focusOuter,
          )}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
