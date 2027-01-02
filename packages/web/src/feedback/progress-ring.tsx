import { cx, mergeClasses } from "../common/lib.ts";
import {
  percentOf,
  progressProps,
  type ProgressState,
  type ProgressValue,
} from "../parts/progress-track.tsx";
import { StatusIcon } from "./status-icon.tsx";
import { progressMotion } from "../parts/transitions.ts";

const ARCS: Record<ProgressState, string> = {
  running: "text-ui-border-selected",
  success: "text-ui-success-solid",
  error: "text-ui-error-solid",
};

/** 环宽是半径的 16%，从正上方顺时针走 */
const RING = { cx: 32, cy: 32, r: 29.44, strokeWidth: 5.12, pathLength: 100 };

export type ProgressRingProps = ProgressValue & {
  /** 例如 mx-auto。默认 64 见方，要改写 size-20 */
  className?: string;
};

/** 环形进度 ProgressRing：地方小、只看一个进度时用。label 不显示，只给读屏念，旁边要另外有文字 */
export function ProgressRing({ className, ...progress }: ProgressRingProps) {
  const { value, state = "running" } = progress;
  const percent = percentOf(value, state);
  return (
    <div
      {...progressProps(progress)}
      className={mergeClasses(
        "relative flex size-16 shrink-0 items-center justify-center",
        className,
      )}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle
          {...RING}
          className="text-(--ui-track-bg,var(--color-ui-border-default)) forced-colors:text-[CanvasText] forced-colors:opacity-30"
        />
        <circle
          {...RING}
          strokeDasharray="100 100"
          strokeDashoffset={100 - percent}
          className={cx("forced-colors:text-[CanvasText]", progressMotion, ARCS[state])}
        />
      </svg>
      {state === "running" ? (
        <span className="font-ui-number text-ui-sm font-ui-semibold text-ui-text-primary tabular-nums">
          {percent}%
        </span>
      ) : (
        <StatusIcon tone={state} size={28} />
      )}
    </div>
  );
}
