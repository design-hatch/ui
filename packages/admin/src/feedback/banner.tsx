"use client";

import { X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { useFocusReturn } from "@ui/base-web/focus-return";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { StatusIcon, type StatusTone } from "./status-icon.tsx";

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
  message?: ReactNode;
  /** 右边能解决问题的操作，放 Link，写动作，例如“续费”。一般只放一个 */
  actions?: ReactNode;
  /** 传了才有关闭，点了由页面把横幅拿掉。必须处理的不给关 */
  onClose?: () => void;
  className?: string;
  classNames?: {
    /** 放标题和说明的那一块 */
    content?: string;
    title?: string;
    message?: string;
    actions?: string;
  };
};

/** 横幅 Banner：放在页面内容最上方，问题解决前一直在。只影响一块内容时，放进那块内容里 */
export function Banner({
  tone = "info",
  title,
  message,
  actions,
  onClose,
  className,
  classNames,
}: BannerProps) {
  const box = useRef<HTMLDivElement>(null);
  const focus = useFocusReturn(box);
  return (
    <div
      ref={box}
      {...focus}
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={mergeClasses(
        "flex gap-2 rounded-ui-md inset-ring forced-colors:border",
        message ? "p-3" : "items-center px-3 py-2",
        TONES[tone],
        className,
      )}
    >
      <StatusIcon tone={tone} />
      {/* 操作放不下时换到文字下面：给 classNames.content 写一个最小宽度 */}
      <div className="flex min-w-0 flex-1 flex-wrap gap-[inherit] [align-items:inherit]">
        <div className={mergeClasses("flex min-w-0 flex-1 flex-col gap-0.5", classNames?.content)}>
          <div
            className={mergeClasses(
              "text-ui-md break-words text-ui-text-primary",
              message && "font-ui-semibold",
              classNames?.title,
            )}
          >
            {title}
          </div>
          {message && (
            <div
              className={mergeClasses(
                "text-ui-sm break-words text-ui-text-secondary",
                classNames?.message,
              )}
            >
              {message}
            </div>
          )}
        </div>
        {actions && (
          <div
            className={mergeClasses(
              "flex h-fit shrink-0 gap-3 font-ui-medium",
              classNames?.actions,
            )}
          >
            {actions}
          </div>
        )}
      </div>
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
