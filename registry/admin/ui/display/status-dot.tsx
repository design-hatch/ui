import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";

export type StatusDotTone = "success" | "neutral" | "info" | "warning" | "error";

const DOTS: Record<StatusDotTone, string> = {
  success: "bg-ui-success-solid",
  neutral: "bg-ui-control-off",
  // 进行中是圆环，不只靠颜色区分
  info: "border-2 border-ui-info-solid",
  warning: "bg-ui-warning-solid",
  error: "bg-ui-error-solid",
};

/** 状态点 StatusDot：后面一定要写文字。要更醒目时改用标签 */
export function StatusDot({ tone, children }: { tone: StatusDotTone; children: ReactNode }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-ui-md text-ui-text-primary">
      <span aria-hidden className={cx("size-2 shrink-0 rounded-ui-full", DOTS[tone])} />
      <span className="truncate">{children}</span>
    </span>
  );
}
