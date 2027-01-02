import { cx } from "../common/lib.ts";
import { progressMotion } from "./transitions.ts";

export type ProgressState = "running" | "success" | "error";

export type ProgressValue = {
  /** 在做什么，例如“正在上传 3 个文件” */
  label: string;
  /** 0 到 100 */
  value: number;
  state?: ProgressState;
};

/** 超出范围的算最近的一头，不是数字的算 0。没到 100 时最多写 99，不会还在传就写 100% */
export function percentOf(value: number, state: ProgressState = "running"): number {
  if (state === "success" || value >= 100) return 100;
  return Math.min(99, Math.max(0, Math.round(value) || 0));
}

/** 读屏念的那几个属性。写在画进度的元素上：它里面的文字读屏不念，结果要写在外面 */
export const progressProps = ({
  label,
  value,
  state = "running",
  detail,
}: ProgressValue & { detail?: string }) => {
  const percent = percentOf(value, state);
  return {
    role: "progressbar",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": percent,
    "aria-valuetext":
      state === "error" ? `停在 ${percent}%` : (state === "running" && detail) || `${percent}%`,
  };
};

const BARS: Record<ProgressState, string> = {
  running: "bg-ui-border-selected",
  success: "bg-ui-success-solid",
  error: "bg-ui-error-solid",
};

/** 一条轨道和上面的进度。高度和轨道的颜色由 className 给 */
export const ProgressTrack = ({
  className,
  ...progress
}: ProgressValue & { detail?: string; className: string }) => {
  const { value, state = "running" } = progress;
  return (
    <div
      {...progressProps(progress)}
      className={cx("overflow-hidden rounded-ui-full forced-colors:border", className)}
    >
      <div
        style={{ width: `${percentOf(value, state)}%` }}
        className={cx(
          "h-full rounded-ui-full forced-colors:bg-[CanvasText]",
          progressMotion,
          BARS[state],
        )}
      />
    </div>
  );
};
