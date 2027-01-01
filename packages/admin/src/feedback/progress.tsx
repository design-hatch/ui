"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cx, mergeClasses } from "../common/lib.ts";
import { StatusIcon } from "./status-icon.tsx";

export type ProgressState = "active" | "success" | "error";

export type ProgressTone = "brand" | "success" | "warning" | "error";

const BARS: Record<ProgressTone, string> = {
  brand: "bg-ui-border-selected",
  success: "bg-ui-success-solid",
  warning: "bg-ui-warning-solid",
  error: "bg-ui-error-solid",
};
const TONES = { active: "brand", success: "success", error: "error" } as const;
const ARCS: Record<ProgressState, string> = {
  active: "text-ui-border-selected",
  success: "text-ui-success-solid",
  error: "text-ui-error-solid",
};

/** 进度变了滑过去；打开“减弱动态效果”时直接到位 */
const slide = "duration-ui-normal ease-ui-standard motion-reduce:transition-none";

type TrackProps = { tone: ProgressTone; className?: string };

/** 轨道和上面的进度，放在 Base UI 的 Progress.Root 里 */
const Track = ({ tone, className }: TrackProps) => (
  <BaseProgress.Track
    className={mergeClasses(
      "overflow-hidden rounded-ui-full bg-ui-bg-sunken forced-colors:border",
      className,
    )}
  >
    <BaseProgress.Indicator
      className={cx(
        "rounded-[inherit] transition-[width] forced-colors:bg-[CanvasText]",
        slide,
        BARS[tone],
      )}
    />
  </BaseProgress.Track>
);

/** 分成几段的轨道，满一段亮一段 */
const Segments = ({
  tone,
  className,
  total,
  value,
}: TrackProps & { total: number; value: number }) => (
  <BaseProgress.Track className="flex flex-1 gap-1">
    {Array.from({ length: total }, (_, index) => (
      <span
        key={index}
        className={
          index < Math.round((value / 100) * total)
            ? cx(SEGMENT, BARS[tone], "forced-colors:bg-[CanvasText]")
            : mergeClasses(SEGMENT, "bg-ui-bg-sunken forced-colors:border", className)
        }
      />
    ))}
  </BaseProgress.Track>
);
const SEGMENT = "h-1 flex-1 rounded-ui-full transition-colors duration-ui-fast";

export type ProgressProps = {
  /** line 是 4 高的细条，labeled 上面带说明和百分比，ring 是 64 的环 */
  type?: "line" | "labeled" | "ring";
  /** 在做什么，例如“正在导出”；完成和失败时换成“导出完成”“导出失败”。line 和 ring 不写出来，只给读屏念，旁边要另外有文字 */
  label: string;
  /** 0 到 100 */
  value: number;
  state?: ProgressState;
  /** 进度的颜色，默认跟着 state。只有颜色要变、没有做完也没有失败时传，例如密码强度的弱、中、强。ring 不用它 */
  tone?: ProgressTone;
  /** 分成几段，满一段亮一段。只有 line 能用 */
  segments?: number;
  /** 改高度时写 h-1 这类，line 默认高 20，细条在正中 */
  className?: string;
  /** track 是没走到的那一条 */
  classNames?: { track?: string };
};

/** 进度条 Progress：知道进度时用，不知道时用加载图标 */
export function Progress({
  type = "line",
  label,
  value,
  state = "active",
  tone = TONES[state],
  segments,
  className,
  classNames,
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
        className={mergeClasses(
          "relative flex size-16 shrink-0 items-center justify-center",
          className,
        )}
      >
        <Ring value={now} state={state} />
        {state === "active" ? (
          <span className="font-ui-number text-ui-md font-ui-semibold text-ui-text-primary">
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
        className={mergeClasses("flex h-5 items-center", className)}
      >
        {segments ? (
          <Segments tone={tone} className={classNames?.track} total={segments} value={now} />
        ) : (
          <Track tone={tone} className={mergeClasses("h-1 flex-1", classNames?.track)} />
        )}
      </BaseProgress.Root>
    );
  return (
    <BaseProgress.Root
      {...root}
      className={mergeClasses("flex flex-col gap-2 text-ui-sm", className)}
    >
      <div className="flex items-center gap-2">
        <BaseProgress.Label className="min-w-0 flex-1 truncate font-ui-medium text-ui-text-primary">
          {label}
        </BaseProgress.Label>
        {state !== "active" && <StatusIcon tone={state} size={16} />}
        <span className="shrink-0 font-ui-number text-ui-text-secondary tabular-nums">
          {state === "error" && "停在 "}
          {now}%
        </span>
      </div>
      <Track tone={tone} className={mergeClasses("h-2", classNames?.track)} />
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
