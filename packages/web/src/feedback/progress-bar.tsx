import type { ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import { percentOf, ProgressTrack, type ProgressValue } from "../parts/progress-track.tsx";
import { StatusIcon } from "./status-icon.tsx";

export type ProgressBarProps = ProgressValue & {
  /** 只画一条线，label 只给读屏念，例如放在文件名下面。完成、失败时写什么由应用定 */
  hideLabel?: boolean;
  /** 完成、失败时写在右边，说清是什么，例如“上传失败”。进行中一直写百分比 */
  result?: ReactNode;
  /** 进行中写在右边，不写就是百分比。数得出来的写数量，例如“第 3 个，共 8 个” */
  detail?: string;
  /** 例如 mt-4。宽度默认撑满 */
  className?: string;
  classNames?: {
    /** 轨道：粗细和底色 */
    track?: string;
  };
};

/** 进度条 ProgressBar：知道进度时用，不知道时用加载图标 Spinner */
export function ProgressBar({
  hideLabel = false,
  result,
  detail,
  className,
  classNames,
  ...progress
}: ProgressBarProps) {
  const { label, value, state = "running" } = progress;
  const success = state === "success";
  const track = mergeClasses(
    "h-1.5 bg-(--ui-track-bg,var(--color-ui-border-default))",
    classNames?.track,
  );
  if (hideLabel)
    return (
      <ProgressTrack {...progress} detail={detail} className={mergeClasses(track, className)} />
    );
  return (
    <div className={mergeClasses("flex w-full min-w-0 flex-col gap-2 text-ui-sm", className)}>
      <div className="flex items-center">
        <span className="min-w-0 flex-1 wrap-anywhere text-ui-text-primary">{label}</span>
        {state === "running" && (
          // 读屏从下面的轨道念
          <span
            aria-hidden
            className="ml-2 shrink-0 font-ui-number text-ui-text-secondary tabular-nums"
          >
            {detail ?? `${percentOf(value)}%`}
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
      <ProgressTrack {...progress} detail={detail} className={track} />
    </div>
  );
}
