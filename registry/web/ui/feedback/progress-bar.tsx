import { cx } from "@/components/ui/lib";
import { percentOf, ProgressTrack, type ProgressValue } from "@/components/ui/parts/progress-track";
import { StatusIcon } from "@/components/ui/status-icon";

export type ProgressBarProps = ProgressValue & {
  /** 完成、失败时写在右边，说清是什么，例如“上传失败”。进行中一直写百分比 */
  result?: string;
  /** 只用来排布，例如 mt-4。宽度默认撑满 */
  className?: string;
};

/** 进度条 ProgressBar：知道进度时用，不知道时用加载图标 Spinner */
export function ProgressBar({ result, className, ...progress }: ProgressBarProps) {
  const { label, value, state = "running" } = progress;
  const success = state === "success";
  return (
    <div className={cx("flex w-full min-w-0 flex-col gap-2 text-ui-sm", className)}>
      <div className="flex items-center">
        <span className="min-w-0 flex-1 wrap-anywhere text-ui-text-primary">{label}</span>
        {state === "running" && (
          // 读屏从下面的轨道念
          <span
            aria-hidden
            className="ml-2 shrink-0 font-ui-number text-ui-text-secondary tabular-nums"
          >
            {percentOf(value)}%
          </span>
        )}
        {/* 一直在页面里，做完放进字时读屏才会念 */}
        <div aria-live="polite" className="max-w-1/2 shrink-0">
          {state !== "running" && (
            <span
              className={cx(
                "ml-2 flex items-center gap-2",
                success ? "text-ui-success-text" : "text-ui-error-text",
              )}
            >
              <StatusIcon tone={state} size={16} />
              <span className="min-w-0 wrap-anywhere">
                {result ?? (success ? "已完成" : "没有完成")}
              </span>
            </span>
          )}
        </div>
      </div>
      <ProgressTrack {...progress} className="h-1.5 bg-ui-border-default" />
    </div>
  );
}
