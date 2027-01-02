"use client";

import { Check, RotateCw } from "lucide-react";
import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";
import { cx, focusOuter, layer, layerHover, mergeClasses } from "../common/lib.ts";
import {
  percentOf,
  progressProps,
  type ProgressState,
  type ProgressValue,
} from "../parts/progress-track.tsx";
import { progressMotion } from "../parts/transitions.ts";
import { StatusIcon } from "./status-icon.tsx";
import { Tooltip } from "./tooltip.tsx";

const ARCS: Record<ProgressState, string> = {
  running: "text-ui-border-selected",
  paused: "text-ui-text-disabled",
  success: "text-ui-success-solid",
  error: "text-ui-error-solid",
};

/** 环宽是半径的两成，从正上方顺时针走 */
const RING = { cx: 16, cy: 16, r: 14.4, strokeWidth: 3.2, pathLength: 100 };
/** 两头各多走 1：0% 时不露出一根细线，100% 时接口处没有缝 */
const arcOffset = (percent: number) => 103 - percent * 1.02;
/** Windows 高对比度不管图形的颜色，自己换成系统的文字色 */
const forced = "forced-colors:text-[CanvasText]";
const BOX = "relative flex size-8 shrink-0 items-center justify-center rounded-ui-full";

export type ProgressRingProps = Omit<ProgressValue, "value"> & {
  /** 0 到 100。算不出进度时改用加载图标 Spinner */
  value: number;
  /** 失败时整个环变成“重试”按钮 */
  onRetry?: () => void;
  /** 只用来排布 */
  className?: string;
};

/**
 * 环形进度 ProgressRing：地方小、只看一个进度时用。label 不显示，只给读屏念，旁边要另外有文字；
 * 它跟着状态换，例如“正在上传”“上传完成”“上传失败”
 */
export function ProgressRing({ onRetry, className, ...progress }: ProgressRingProps) {
  const { label, value, state = "running" } = progress;
  const root = useRef<HTMLDivElement>(null);
  const retry = state === "error" && onRetry;
  const ring = (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      className="absolute inset-0 -rotate-90"
    >
      <circle
        {...RING}
        className={cx(
          "text-(color:--ui-track-bg,var(--color-ui-bg-sunken)) forced-colors:opacity-30",
          forced,
        )}
      />
      <circle
        {...RING}
        strokeDasharray="102 110"
        strokeDashoffset={arcOffset(percentOf(value, state))}
        className={cx(progressMotion, ARCS[state], forced)}
      />
    </svg>
  );
  return (
    <div className={mergeClasses("relative shrink-0", className)}>
      <div
        ref={root}
        {...(!retry && progressProps(progress))}
        // 点了重试，按钮没了，焦点停在这里
        tabIndex={-1}
        className={cx(BOX, focusOuter)}
      >
        {retry ? (
          <RetryButton root={root} label={label} onClick={retry}>
            {ring}
          </RetryButton>
        ) : (
          <>
            {ring}
            {state === "success" ? (
              <Check size={16} className={cx("text-ui-success-text", forced)} />
            ) : state === "error" ? (
              <StatusIcon tone="error" size={16} />
            ) : (
              <span className="font-ui-number text-ui-2xs font-ui-semibold text-ui-text-primary tabular-nums">
                {percentOf(value, state)}
              </span>
            )}
          </>
        )}
      </div>
      {/* 进度里面的文字读屏不念，结果另写一份 */}
      <div aria-live="polite" className="sr-only">
        {(state === "success" || state === "error") && label}
      </div>
    </div>
  );
}

type RetryButtonProps = {
  root: RefObject<HTMLDivElement | null>;
  label: string;
  onClick: () => void;
  children: ReactNode;
};

function RetryButton({ root, label, onClick, children }: RetryButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  // 焦点在环上时，变成按钮就进按钮，变回进度就回到环上，不会掉到页面开头
  useLayoutEffect(() => {
    const [ring, own] = [root.current, button.current];
    if (document.activeElement === ring) own?.focus();
    return () => {
      if (document.activeElement === own) ring?.focus();
    };
  }, [root]);
  return (
    <Tooltip label="重试" placement="bottom">
      <button
        ref={button}
        type="button"
        aria-label={`${label}，重试`}
        onClick={onClick}
        className={cx(
          BOX,
          layer,
          layerHover,
          focusOuter,
          "cursor-default text-ui-error-text select-none",
        )}
      >
        {children}
        <RotateCw size={16} />
      </button>
    </Tooltip>
  );
}
