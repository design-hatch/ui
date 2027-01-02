"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import {
  PROGRESS_TONES,
  progressRoot,
  ProgressTrack,
  type ProgressTone,
  type ProgressValue,
} from "../parts/progress-track.tsx";
import { StatusIcon } from "./status-icon.tsx";

export type { ProgressState, ProgressTone } from "../parts/progress-track.tsx";

export type ProgressBarProps = ProgressValue & {
  /** 只画一条 4 高的细线，label 只给读屏念，旁边要另外有文字 */
  hideLabel?: boolean;
  /** 写在右边，代替百分比，例如“46 / 77 MB” */
  detail?: ReactNode;
  /** 完成、失败时写在右边，说清是什么。不传时完成写 100%，失败写“停在 64%” */
  result?: ReactNode;
  /** 进度的颜色，默认跟着 state。只有颜色要变、没有做完也没有失败时传，例如弱、中、强 */
  tone?: ProgressTone;
  /** 分成几段，满一段亮一段 */
  segments?: number;
  /** 改高度时写 h-1 这类：hideLabel 时默认高 20，细条在正中 */
  className?: string;
  classNames?: {
    /** 没走到的那一条：粗细和底色 */
    track?: string;
  };
};

/** 进度条 ProgressBar：知道进度时用，不知道时用加载图标。地方小、只看一个进度时用环形的 ProgressRing */
export function ProgressBar({
  label,
  hideLabel = false,
  value,
  state = "running",
  detail,
  result,
  tone = PROGRESS_TONES[state],
  segments,
  className,
  classNames,
}: ProgressBarProps) {
  const root = progressRoot({ value, state });
  const track = (size: string) => (
    <ProgressTrack
      tone={tone}
      value={root.value}
      segments={segments}
      className={cx(!segments && size, classNames?.track)}
    />
  );
  if (hideLabel)
    return (
      <BaseProgress.Root
        {...root}
        aria-label={label}
        className={mergeClasses("flex h-5 items-center", className)}
      >
        {track("h-1 flex-1")}
      </BaseProgress.Root>
    );
  const running = state === "running";
  return (
    <BaseProgress.Root
      {...root}
      className={mergeClasses("flex flex-col gap-2 text-ui-sm", className)}
    >
      <div className="flex items-center gap-2">
        <BaseProgress.Label className="min-w-0 flex-1 truncate font-ui-medium text-ui-text-primary">
          {label}
        </BaseProgress.Label>
        {!running && <StatusIcon tone={state} size={16} />}
        <span className="shrink-0 font-ui-number text-ui-text-secondary tabular-nums">
          {(running ? detail : (result ?? detail)) ?? (
            <>
              {state === "error" && "停在 "}
              {root.value}%
            </>
          )}
        </span>
      </div>
      {track("h-2")}
    </BaseProgress.Root>
  );
}
