"use client";

import { type RefObject, useEffect, useRef } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import { progressMotion } from "./transitions.ts";

export type ProgressState = "running" | "paused" | "success" | "error";

export type ProgressValue = {
  /** 在做什么，例如“正在导出” */
  label: string;
  /** 0 到 100。算不出进度时是 null */
  value: number | null;
  state?: ProgressState;
};

/** 超出范围的算最近的一头，不是数字的算 0。没到 100 时最多写 99，不会还在传就写 100% */
export function percentOf(value: number | null, state: ProgressState = "running"): number {
  if (state === "success" || (value ?? 0) >= 100) return 100;
  return Math.min(99, Math.max(0, Math.round(value ?? 0) || 0));
}

/** 读屏念的那几个属性。写在画进度的元素上：它里面的文字读屏不念，结果要写在外面 */
export const progressProps = ({ label, value, state = "running" }: ProgressValue) => {
  const percent = percentOf(value, state);
  // 不知道到哪了就不写，读屏会念成“正在进行”
  const unknown = value === null && state !== "success";
  return {
    role: "progressbar",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": unknown ? undefined : percent,
    "aria-valuetext": unknown
      ? undefined
      : state === "error" || state === "paused"
        ? `停在 ${percent}%`
        : `${percent}%`,
  };
};

const BARS: Record<ProgressState, string> = {
  running: "bg-ui-border-selected",
  paused: "bg-ui-text-disabled",
  success: "bg-ui-success-solid",
  error: "bg-ui-error-solid",
};

/** 算不出进度时，一小段从左走到右，1.5 秒一趟。打开“减弱动态效果”时停在原处 */
function useSweep(bar: RefObject<HTMLElement | null>, on: boolean) {
  useEffect(() => {
    const element = bar.current;
    if (!on || !element) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let sweep: Animation | undefined;
    const play = () => {
      sweep?.cancel();
      // 按这一小段自己的宽度算：从左边外面，走到右边外面
      sweep = still.matches
        ? undefined
        : element.animate(
            { left: ["0%", "0%"], translate: ["-100%", "312.5%"] },
            { duration: 1500, iterations: Number.POSITIVE_INFINITY },
          );
    };
    play();
    still.addEventListener("change", play);
    return () => {
      still.removeEventListener("change", play);
      sweep?.cancel();
    };
  }, [bar, on]);
}

/** 一条轨道和上面的进度，默认高 4。放在进度条、传输项、状态栏里 */
export function ProgressTrack({ className, ...progress }: ProgressValue & { className?: string }) {
  const { value, state = "running" } = progress;
  const bar = useRef<HTMLDivElement>(null);
  const unknown = value === null && state === "running";
  useSweep(bar, unknown);
  return (
    <div
      {...progressProps(progress)}
      className={mergeClasses(
        "relative h-1 w-full shrink-0 overflow-hidden rounded-ui-full bg-(--ui-track-bg,var(--color-ui-bg-sunken)) forced-colors:border",
        className,
      )}
    >
      <div
        // 算不出来和有数字的各是一条，不然会从那一小段的宽度滑过去
        key={unknown ? "sweep" : "value"}
        ref={bar}
        style={unknown ? undefined : { width: `${percentOf(value, state)}%` }}
        className={cx(
          "absolute inset-y-0 rounded-ui-full forced-colors:bg-[CanvasText]",
          unknown ? "left-[27%] w-[32%]" : cx("left-0", progressMotion),
          BARS[state],
        )}
      />
    </div>
  );
}
