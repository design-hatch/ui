/* 进度条和环形进度共用的：几种状态、颜色，和给读屏的数字 */

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cx, mergeClasses } from "../common/lib.ts";

export type ProgressState = "running" | "success" | "error";

export type ProgressTone = "brand" | "success" | "warning" | "error";

export type ProgressValue = {
  /** 在做什么，例如“正在导出”；完成和失败时换成“导出完成”“导出失败” */
  label: string;
  /** 0 到 100 */
  value: number;
  state?: ProgressState;
};

export const PROGRESS_TONES = { running: "brand", success: "success", error: "error" } as const;

const BARS: Record<ProgressTone, string> = {
  brand: "bg-ui-border-selected",
  success: "bg-ui-success-solid",
  warning: "bg-ui-warning-solid",
  error: "bg-ui-error-solid",
};

/** 进度变了滑过去；打开“减弱动态效果”时直接到位 */
export const progressSlide = "duration-ui-normal ease-ui-standard motion-reduce:transition-none";

/** 写到 Base UI 的 Progress.Root 上：几成了，读屏怎么念 */
export function progressRoot({ value, state = "running" }: Omit<ProgressValue, "label">) {
  const now = state === "success" ? 100 : Math.min(100, Math.max(0, Math.round(value)));
  return {
    value: now,
    getAriaValueText: () =>
      state === "running" ? `${now}%` : state === "success" ? "100%，已完成" : `失败，停在 ${now}%`,
  };
}

type TrackProps = {
  tone: ProgressTone;
  value: number;
  /** 分成几段，满一段亮一段。不传就是一整条 */
  segments?: number;
  className?: string;
};

/** 轨道和上面的进度，放在 Base UI 的 Progress.Root 里 */
export const ProgressTrack = ({ tone, value, segments, className }: TrackProps) =>
  segments ? (
    <BaseProgress.Track className="flex flex-1 gap-1">
      {Array.from({ length: segments }, (_, index) => (
        <span
          key={index}
          className={
            index < Math.round((value / 100) * segments)
              ? cx(SEGMENT, BARS[tone], "forced-colors:bg-[CanvasText]")
              : mergeClasses(SEGMENT, TRACK, className)
          }
        />
      ))}
    </BaseProgress.Track>
  ) : (
    <BaseProgress.Track
      className={mergeClasses("overflow-hidden rounded-ui-full", TRACK, className)}
    >
      <BaseProgress.Indicator
        className={cx(
          "rounded-[inherit] transition-[width] forced-colors:bg-[CanvasText]",
          progressSlide,
          BARS[tone],
        )}
      />
    </BaseProgress.Track>
  );

/** 和凹陷底一样灰，放在上面时换一种 */
const TRACK = "bg-(--ui-track-bg,var(--color-ui-bg-sunken)) forced-colors:border";
const SEGMENT = "h-1 flex-1 rounded-ui-full transition-colors duration-ui-fast";
