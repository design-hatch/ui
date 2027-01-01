import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { StatusIcon, type StatusTone } from "../feedback/status-icon.tsx";

const TONES: Record<StatusTone, string> = {
  info: "bg-ui-info-muted",
  success: "bg-ui-success-muted",
  warning: "bg-ui-warning-muted",
  error: "bg-ui-error-muted",
};

export type CalloutProps = {
  tone?: StatusTone;
  title: ReactNode;
  /** 一两句话，里面能放链接 */
  children: ReactNode;
  /** 例如 my-6 */
  className?: string;
  classNames?: {
    title?: string;
    /** 标题下面的说明 */
    content?: string;
  };
};

/** 提示块 Callout：在正文里提醒读者，一篇不超过三处。它是正文的一部分，不能关；页面级的通知用横幅 Banner */
export function Callout({ tone = "info", title, children, className, classNames }: CalloutProps) {
  return (
    <div
      role="note"
      className={mergeClasses(
        "flex gap-3 rounded-ui-2xl p-5 forced-colors:border",
        TONES[tone],
        className,
      )}
    >
      <StatusIcon tone={tone} className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-ui-lg wrap-anywhere text-ui-text-primary">
        <p className={mergeClasses("font-ui-semibold", classNames?.title)}>{title}</p>
        <div className={mergeClasses("leading-ui-relaxed", classNames?.content)}>{children}</div>
      </div>
    </div>
  );
}
