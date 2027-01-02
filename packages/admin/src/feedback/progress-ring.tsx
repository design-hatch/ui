"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cx, mergeClasses } from "../common/lib.ts";
import {
  progressRoot,
  progressSlide,
  type ProgressState,
  type ProgressValue,
} from "../parts/progress-track.tsx";
import { StatusIcon } from "./status-icon.tsx";

const ARCS: Record<ProgressState, string> = {
  running: "text-ui-border-selected",
  success: "text-ui-success-solid",
  error: "text-ui-error-solid",
};

/** 环宽是直径的 9%，从正上方顺时针走 */
const RING = { cx: 32, cy: 32, r: 29.12, strokeWidth: 5.76, pathLength: 100 };

export type ProgressRingProps = ProgressValue & {
  /** 改大小时写 size-12 这类，默认 64 */
  className?: string;
};

/** 环形进度 ProgressRing：地方小、只看一个进度时用。label 不显示，只给读屏念，旁边要另外有文字 */
export function ProgressRing({ label, value, state = "running", className }: ProgressRingProps) {
  const root = progressRoot({ value, state });
  return (
    <BaseProgress.Root
      {...root}
      aria-label={label}
      className={mergeClasses(
        "relative flex size-16 shrink-0 items-center justify-center",
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        className="absolute inset-0 -rotate-90"
      >
        <circle
          {...RING}
          className="text-(color:--ui-track-bg,var(--color-ui-bg-sunken)) forced-colors:text-[CanvasText] forced-colors:opacity-30"
        />
        <circle
          {...RING}
          strokeDasharray="100 100"
          strokeDashoffset={100 - root.value}
          className={cx(
            "transition-[stroke-dashoffset] forced-colors:text-[CanvasText]",
            progressSlide,
            ARCS[state],
          )}
        />
      </svg>
      {state === "running" ? (
        <span className="font-ui-number text-ui-md font-ui-semibold text-ui-text-primary">
          {root.value}%
        </span>
      ) : (
        <StatusIcon tone={state} size={24} />
      )}
    </BaseProgress.Root>
  );
}
