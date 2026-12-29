"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFocusReturn } from "@/components/ui/focus-return";
import { cx, noDrag } from "@/components/ui/lib";
import { type Point, usePointerDrag } from "@/components/ui/parts/use-pointer-drag";

/** 移动这么远才算拖。双击时手会抖一下，不能跟着变宽 */
const SLOP = 3;

export type SplitterProps = {
  /** 拖的是什么，例如“侧边栏宽度” */
  label: string;
  /** 被拖的那一块的 id */
  controls?: string;
  /** vertical 是左右分，horizontal 是上下分 */
  orientation?: "vertical" | "horizontal";
  /** 被拖的那一块在它的哪一边：start 是左边、上边，end 是右边、下边，例如检查器 */
  side?: "start" | "end";
  /** 那一块现在多宽，上下分时是多高。按比例分的自己换算成像素 */
  value: number;
  min: number;
  max: number;
  /** 双击、按回车恢复成它 */
  defaultValue: number;
  /** 拖的时候一直叫。整页很重时，这里只改 CSS 变量，拖完再进状态 */
  onValueChange: (value: number) => void;
  /** 拖完、按键、双击以后叫一次，在这里存下来。按 Esc 取消时给的是原来的宽度 */
  onValueCommitted?: (value: number) => void;
};

/**
 * 分栏拖拽条 Splitter：放在 gap-3 的一行（或一列）里，正好盖住两块之间 12 的缝。
 * 方向键每次 8，按住 Shift 每次 32。那一块收起来、不能拖时直接不渲染它
 */
export function Splitter({
  label,
  controls,
  orientation = "vertical",
  side = "start",
  value,
  min,
  max,
  defaultValue,
  onValueChange,
  onValueCommitted,
}: SplitterProps) {
  const vertical = orientation === "vertical";
  /** 往右、往下挪一点，是变宽还是变窄 */
  const direction = side === "start" ? 1 : -1;
  const box = useRef<HTMLDivElement>(null);
  const leave = useFocusReturn(box);
  /** 最近一次按下以后拖过。画面上的 dragging 要等重画，不能拿来判断 */
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);

  // 窗口窄到最宽比最窄还小时，听最窄的；存坏了的宽度用默认的
  const within = (next: number) => Math.max(min, Math.min(max, Math.round(next)));
  const now = within(Number.isFinite(value) ? value : defaultValue);
  const commit = (next: number) => {
    onValueChange(within(next));
    onValueCommitted?.(within(next));
  };

  const shift = (at: Point, from: Point) => direction * (vertical ? at.x - from.x : at.y - from.y);
  const finish = (next: number) => {
    if (!moved.current) return;
    setDragging(false);
    commit(next);
  };
  const { press } = usePointerDrag<number>({
    instant: true,
    onMove(start, at, from) {
      if (!moved.current && Math.abs(shift(at, from)) < SLOP) return;
      moved.current = true;
      setDragging(true);
      onValueChange(within(start + shift(at, from)));
    },
    onDrop: (start, at, from) => finish(start + shift(at, from)),
    onCancel: finish,
  });

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const step = direction * (event.shiftKey ? 32 : 8);
    const next: Record<string, number> = {
      [vertical ? "ArrowLeft" : "ArrowUp"]: now - step,
      [vertical ? "ArrowRight" : "ArrowDown"]: now + step,
      Home: min,
      End: max,
      Enter: defaultValue,
    };
    const to = next[event.key];
    if (to === undefined) return;
    event.preventDefault();
    commit(to);
  };

  const cursor = vertical ? "cursor-col-resize" : "cursor-row-resize";
  return (
    <div
      ref={box}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={orientation}
      aria-controls={controls}
      aria-valuemin={min}
      aria-valuemax={Math.max(min, max)}
      aria-valuenow={now}
      aria-valuetext={`${now} 像素`}
      onFocus={leave.onFocus}
      // 正在写字时拖一下分栏，光标还留在原处
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        moved.current = false;
        press(event, now);
      }}
      // 点一下马上又拖的，松手时也会报双击，那不是要恢复
      onDoubleClick={() => !moved.current && commit(defaultValue)}
      onKeyDown={onKeyDown}
      className={cx(
        "group/splitter flex shrink-0 touch-none items-center justify-center outline-none",
        vertical ? "-mx-3 w-3" : "-my-3 h-3",
        cursor,
        noDrag,
      )}
    >
      <span
        className={cx(
          "rounded-ui-full forced-colors:bg-[CanvasText]",
          dragging
            ? cx("bg-ui-border-selected", vertical ? "h-full w-1" : "h-1 w-full")
            : cx(
                "bg-ui-border-default duration-ui-fast group-hover/splitter:bg-ui-border-strong group-focus-visible/splitter:bg-ui-border-strong",
                // 焦点只框住把手，不框整条
                "outline-offset-2 outline-ui-border-focus group-focus-visible/splitter:outline-2",
                vertical
                  ? "h-8 w-0.5 transition-[width,background-color] group-hover/splitter:w-1 group-focus-visible/splitter:w-1"
                  : "h-0.5 w-8 transition-[height,background-color] group-hover/splitter:h-1 group-focus-visible/splitter:h-1",
              ),
        )}
      />
      {/* 拖到头以后光标会离开这条缝，盖一层让它一直是左右箭头 */}
      {dragging &&
        createPortal(<div className={cx("fixed inset-0 z-50", cursor)} />, document.body)}
    </div>
  );
}
