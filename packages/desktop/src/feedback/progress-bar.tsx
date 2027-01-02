import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { percentOf, ProgressTrack, type ProgressValue } from "../parts/progress-track.tsx";
import { StatusIcon } from "./status-icon.tsx";

export type ProgressBarProps = ProgressValue & {
  /** 只剩一条线，名称给读屏念。旁边已经写着在做什么时用，例如列表的一行里 */
  hideLabel?: boolean;
  /** 写在右边。不传就是百分比；超过 10 秒的写上还剩多久，例如“46 / 77 MB，剩余 12 秒” */
  detail?: ReactNode;
  /** 完成、失败时写在右边，代替 detail，例如“已保存到下载” */
  result?: ReactNode;
  /** 例如 mt-4。宽度默认撑满 */
  className?: string;
  classNames?: {
    /** 上面的名称 */
    label?: string;
    /** 名称右边的字 */
    detail?: string;
    /** 轨道：粗细和底色 */
    track?: string;
  };
};

/**
 * 进度条 ProgressBar：算不出进度时 value 传 null。label 跟着状态换，例如“正在导出”“导出完成”“导出失败”。
 * 超过 10 秒的任务要能取消或转到后台，按钮放在它旁边
 */
export function ProgressBar({
  hideLabel = false,
  detail: running,
  result: ended,
  className,
  classNames,
  ...progress
}: ProgressBarProps) {
  const { label, value, state = "running" } = progress;
  const result = state === "success" || state === "error" ? state : undefined;
  const known = value !== null || state === "success";
  const detail = result ? (ended ?? running) : running;
  if (hideLabel)
    return <ProgressTrack {...progress} className={mergeClasses(classNames?.track, className)} />;
  return (
    <div className={mergeClasses("flex min-w-0 flex-col gap-2 text-ui-sm w-full", className)}>
      <div className="flex gap-1">
        {/* 进行中读屏从下面的轨道念名称；有了结果换成一段新的，读屏马上念 */}
        <div
          aria-live="polite"
          className={mergeClasses(
            "min-w-0 flex-1 font-ui-medium text-ui-text-primary",
            classNames?.label,
          )}
        >
          <div key={result} aria-hidden={!result} className="flex gap-1">
            {result && <StatusIcon tone={result} size={16} className="mt-0.5" />}
            <span className="min-w-0 wrap-anywhere">{label}</span>
          </div>
        </div>
        {(detail || known) && (
          <span
            aria-hidden={!detail}
            className={mergeClasses(
              "max-w-2/3 shrink-0 text-right font-ui-number wrap-anywhere text-ui-text-secondary tabular-nums",
              classNames?.detail,
            )}
          >
            {detail || `${percentOf(value, state)}%`}
          </span>
        )}
      </div>
      <ProgressTrack {...progress} className={classNames?.track} />
    </div>
  );
}
