"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { ChevronDown, ChevronUp, Clock3, History, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useFocusKeep, useFocusReturn } from "@/components/ui/focus-return";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { type ProgressState, ProgressTrack } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { StatusIcon } from "@/components/ui/status-icon";

export type Task = {
  key: string;
  /** 例如“导出报表” */
  name: string;
  state: "waiting" | "running" | "success" | "error";
  /** 做到哪了、结果是什么，例如“820 / 1,284 行”；失败时写原因。排队的不传会写“排队中” */
  description?: string;
  /** 0 到 100，收起以后的进度条按它算 */
  progress?: number;
  /** 传了就能取消 */
  onCancel?: () => void;
  /** 失败的“重试”，完成的“下载” */
  action?: { label: string; onClick: () => void };
};

export type TaskProgressProps = {
  tasks: readonly Task[];
  open: boolean;
  /** 点关闭时传 false。只是收走这一块，任务照常进行 */
  onOpenChange: (open: boolean) => void;
  /** 传了就在标题后面多一个“任务记录”，去看以前的导入和导出 */
  onHistory?: () => void;
  /** 一开始就收起，只露出标题和进度 */
  defaultCollapsed?: boolean;
  className?: string;
};

/** 任务进度 TaskProgress：导出、导入这类要等的任务。完成后留到手动关闭，放在 TaskDock 里 */
export function TaskProgress({
  tasks,
  open,
  onOpenChange,
  onHistory,
  defaultCollapsed = false,
  className,
}: TaskProgressProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const box = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const back = useFocusReturn(box, open);
  // 取消、重试点完就没了，焦点放到收起按钮上
  const keep = useFocusKeep(box, () => toggle.current);

  const { title, percent, state } = summarize(tasks, collapsed);
  return (
    <section
      ref={box}
      onFocus={(event) => {
        back.onFocus(event);
        keep.onFocus();
      }}
      onBlur={keep.onBlur}
      aria-label="任务进度"
      inert={!open}
      className={cx(
        "flex w-93.5 max-w-full flex-col overflow-hidden rounded-ui-md bg-ui-bg-raised shadow-ui-lg transition-[opacity,translate,visibility] forced-colors:border",
        open
          ? "duration-ui-normal ease-ui-enter motion-safe:starting:translate-y-2 starting:opacity-0"
          : "invisible opacity-0 duration-ui-fast ease-ui-exit motion-safe:translate-y-2",
        className,
      )}
    >
      <div className="flex h-12 shrink-0 items-center gap-2 pr-2 pl-4">
        <p
          role="status"
          className="min-w-0 flex-1 truncate text-ui-md font-semibold text-ui-text-primary"
        >
          {title}
        </p>
        {onHistory && <IconButton icon={History} label="任务记录" size="sm" onClick={onHistory} />}
        <IconButton
          ref={toggle}
          icon={collapsed ? ChevronUp : ChevronDown}
          label={collapsed ? "展开" : "收起"}
          aria-expanded={!collapsed}
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
        />
        <IconButton icon={X} label="关闭" size="sm" onClick={() => onOpenChange(false)} />
      </div>
      {collapsed ? (
        <BaseProgress.Root value={percent} aria-label={title}>
          <ProgressTrack state={state} className="h-1" />
        </BaseProgress.Root>
      ) : (
        <ul className="max-h-75 overflow-y-auto border-t border-ui-border-default py-1">
          {tasks.map((task) => (
            <TaskRow key={task.key} task={task} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** 还有没做完的先写它；都做完了写结果。收起时看不到是哪个失败，所以标题里补上 */
function summarize(tasks: readonly Task[], collapsed: boolean) {
  const count = (state: Task["state"]) => tasks.filter((task) => task.state === state).length;
  const failed = count("error");
  const done = count("success");
  const left = tasks.length - failed - done;
  const title =
    left > 0
      ? `正在处理 ${left} 个任务${collapsed && failed > 0 ? `，${failed} 个失败` : ""}`
      : [done > 0 && `${done} 个任务已完成`, failed > 0 && `${failed} 个${done ? "" : "任务"}失败`]
          .filter(Boolean)
          .join("，");
  // 结束的不管成没成都算走完，没开始的算 0
  const sum = tasks.reduce(
    (total, { state, progress = 0 }) =>
      total + (state === "running" ? progress : state === "waiting" ? 0 : 100),
    0,
  );
  const state: ProgressState = left > 0 ? "active" : failed > 0 ? "error" : "success";
  return { title, percent: Math.round(sum / Math.max(1, tasks.length)), state };
}

const SPOKEN = { waiting: "", running: "进行中", success: "已完成", error: "失败" };

type TaskRowProps = {
  task: Task;
};

function TaskRow({
  task: { name, state, description = state === "waiting" ? "排队中" : undefined, onCancel, action },
}: TaskRowProps) {
  return (
    <li className="flex items-center gap-3 px-4 py-2">
      {state === "running" ? (
        <Spinner />
      ) : state === "waiting" ? (
        <Clock3 size={20} className="shrink-0 text-ui-text-secondary" />
      ) : (
        <StatusIcon tone={state} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-ui-sm font-medium text-ui-text-primary">
          {name}
          <span className="sr-only">{SPOKEN[state]}</span>
        </p>
        {description && (
          <p
            className={cx(
              "text-ui-xs break-words",
              state === "error"
                ? "text-ui-error-text"
                : "font-ui-number text-ui-text-secondary tabular-nums",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={`${action.label}${name}`}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
      {onCancel && <IconButton icon={X} label={`取消${name}`} size="sm" onClick={onCancel} />}
    </li>
  );
}

/** 批量操作栏露出来时，往上让开它：它高 48，再留 12 */
const avoidBar =
  "transition-[translate] duration-ui-normal ease-ui-standard motion-reduce:transition-none in-[body:has([role=toolbar][aria-label=批量操作]:not([inert]))]:-translate-y-15";

/** 任务进度停的地方：右下角、分页行上方。窗口矮时里面的列表自己滚动。放在应用最外层，换页面时不会中断 */
export const TaskDock = ({ children }: { children: ReactNode }) => (
  <div
    className={cx(
      "fixed right-6 bottom-[calc(--spacing(18)+env(safe-area-inset-bottom))] z-30 flex max-w-[calc(100vw-48px)] flex-col",
      "max-h-[calc(100dvh-(--spacing(24))-env(safe-area-inset-top)-env(safe-area-inset-bottom))]",
      // 面板关着时外框还占着地方，不能挡住下面的按钮
      "pointer-events-none *:pointer-events-auto",
      avoidBar,
    )}
  >
    {children}
  </div>
);
