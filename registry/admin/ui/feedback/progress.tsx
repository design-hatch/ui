"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cx } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";

export type ProgressState = "active" | "success" | "error";

const BARS: Record<ProgressState, string> = {
  active: "bg-ui-border-selected",
  success: "bg-ui-success-solid",
  error: "bg-ui-error-solid",
};
const ARCS: Record<ProgressState, string> = {
  active: "text-ui-border-selected",
  success: "text-ui-success-solid",
  error: "text-ui-error-solid",
};

/** 进度变了滑过去；打开“减弱动态效果”时直接到位 */
const slide = "duration-ui-normal ease-ui-standard motion-reduce:transition-none";

export type ProgressTrackProps = {
  state?: ProgressState;
  className: string;
};

/** 轨道和上面的进度，放在 Base UI 的 Progress.Root 里。高度和圆角由 className 给 */
export const ProgressTrack = ({ state = "active", className }: ProgressTrackProps) => (
  <BaseProgress.Track
    className={cx("overflow-hidden bg-ui-bg-sunken forced-colors:border", className)}
  >
    <BaseProgress.Indicator
      className={cx(
        "rounded-[inherit] transition-[width] forced-colors:bg-[CanvasText]",
        slide,
        BARS[state],
      )}
    />
  </BaseProgress.Track>
);

export type ProgressProps = {
  /** line 是 4 高的细条，labeled 上面带说明和百分比，ring 是 64 的环 */
  type?: "line" | "labeled" | "ring";
  /** 在做什么，例如“正在导出”；完成和失败时换成“导出完成”“导出失败”。line 和 ring 不写出来，只给读屏念，旁边要另外有文字 */
  label: string;
  /** 0 到 100 */
  value: number;
  state?: ProgressState;
  className?: string;
};

/** 进度条 Progress：知道进度时用，不知道时用加载图标 */
export function Progress({
  type = "line",
  label,
  value,
  state = "active",
  className,
}: ProgressProps) {
  const now = state === "success" ? 100 : Math.min(100, Math.max(0, Math.round(value)));
  const root = {
    value: now,
    getAriaValueText: () =>
      state === "active" ? `${now}%` : state === "success" ? "100%，已完成" : `失败，停在 ${now}%`,
  };
  if (type === "ring")
    return (
      <BaseProgress.Root
        {...root}
        aria-label={label}
        className={cx("relative flex size-16 shrink-0 items-center justify-center", className)}
      >
        <Ring value={now} state={state} />
        {state === "active" ? (
          <span className="font-ui-number text-ui-md font-semibold text-ui-text-primary">
            {now}%
          </span>
        ) : (
          <StatusIcon tone={state} size={24} />
        )}
      </BaseProgress.Root>
    );
  if (type === "line")
    return (
      <BaseProgress.Root
        {...root}
        aria-label={label}
        className={cx("flex h-5 items-center", className)}
      >
        <ProgressTrack state={state} className="h-1 flex-1 rounded-ui-full" />
      </BaseProgress.Root>
    );
  return (
    <BaseProgress.Root {...root} className={cx("flex flex-col gap-2 text-ui-sm", className)}>
      <div className="flex items-center gap-2">
        <BaseProgress.Label className="min-w-0 flex-1 truncate font-medium text-ui-text-primary">
          {label}
        </BaseProgress.Label>
        {state !== "active" && <StatusIcon tone={state} size={16} />}
        <span className="shrink-0 font-ui-number text-ui-text-secondary tabular-nums">
          {state === "error" && "停在 "}
          {now}%
        </span>
      </div>
      <ProgressTrack state={state} className="h-2 rounded-ui-full" />
    </BaseProgress.Root>
  );
}

/** 环宽是直径的 9%，从正上方顺时针走 */
const RING = { cx: 32, cy: 32, r: 29.12, strokeWidth: 5.76, pathLength: 100 };

const Ring = ({ value, state }: { value: number; state: ProgressState }) => (
  <svg
    aria-hidden
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    className="absolute inset-0 -rotate-90"
  >
    <circle
      {...RING}
      className="text-ui-bg-sunken forced-colors:text-[CanvasText] forced-colors:opacity-30"
    />
    <circle
      {...RING}
      strokeDasharray="100 100"
      strokeDashoffset={100 - value}
      className={cx(
        "transition-[stroke-dashoffset] forced-colors:text-[CanvasText]",
        slide,
        ARCS[state],
      )}
    />
  </svg>
);
