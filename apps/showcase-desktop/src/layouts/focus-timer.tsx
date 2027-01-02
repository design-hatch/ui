import { GripVertical, Maximize2, Pause, Play, Square } from "lucide-react";
import { useLayoutEffect, useState } from "react";
import { FloatingPanel } from "@ui/desktop/floating-panel";
import { IconButton } from "@ui/desktop/icon-button";
import { cx, dragArea, noDrag } from "@ui/desktop/lib";
import { useDragRegion } from "@ui/desktop/platform";
import { clockText, type Countdown, isRunning, leftAt, pause, start } from "./countdown";

/** 还剩多少，正好在换秒的那一刻重画 */
function useLeft(time: Countdown): number {
  const [now, setNow] = useState(() => Date.now());
  // 画出来之前就换成现在的时刻：停了一会儿再开始时，不会先闪一下多出来的秒数
  useLayoutEffect(() => {
    let next: ReturnType<typeof setTimeout>;
    const tick = () => {
      const at = Date.now();
      setNow(at);
      const left = leftAt(time, at);
      if (isRunning(time) && left > 0) next = setTimeout(tick, left % 1000 || 1000);
    };
    tick();
    return () => clearTimeout(next);
  }, [time]);
  return leftAt(time, now);
}

export type FocusTimerProps = {
  /** 正在做的事 */
  task: string;
  time: Countdown;
  onTimeChange: (time: Countdown) => void;
  /** 不计了，收起这一条 */
  onEnd: () => void;
  onOpenMain: () => void;
};

/** 悬浮的计时条，按住哪里都能拖着走。宽 296 */
export function FocusTimer({ task, time, onTimeChange, onEnd, onOpenMain }: FocusTimerProps) {
  const left = useLeft(time);
  const over = left === 0;
  const running = isRunning(time) && !over;
  return (
    <FloatingPanel
      aria-label="计时"
      {...useDragRegion()}
      className={cx(
        "flex w-74 items-center gap-2 rounded-ui-xl py-3 pr-3 pl-2 select-none",
        dragArea,
      )}
    >
      <GripVertical size={16} aria-hidden className="shrink-0 text-ui-text-tertiary" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span
          role="timer"
          className="font-ui-number text-ui-2xl/6 font-ui-semibold text-ui-text-primary tabular-nums"
        >
          {clockText(left)}
        </span>
        <span className="truncate text-ui-xs text-ui-text-secondary" title={task}>
          {/* 走完时读屏念一声，平时不念 */}
          <span role="status">{over && "时间到，"}</span>
          {task}
        </span>
      </div>
      <IconButton
        icon={running ? Pause : Play}
        label={running ? "暂停" : "开始"}
        disabled={over}
        focusableWhenDisabled
        className={noDrag}
        onClick={() => onTimeChange((running ? pause : start)(time, Date.now()))}
      />
      <IconButton icon={Square} label="结束" className={noDrag} onClick={onEnd} />
      <IconButton icon={Maximize2} label="回到主窗口" className={noDrag} onClick={onOpenMain} />
    </FloatingPanel>
  );
}
