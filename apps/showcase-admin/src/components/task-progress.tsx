import { ChevronDown, ChevronUp, Clock3, History, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { FloatingPanel } from "@ui/admin/floating-dock";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { IconButton } from "@ui/admin/icon-button";
import { cx } from "@ui/admin/lib";
import { ListGroup, ListRow } from "@ui/admin/list-item";
import { Progress, type ProgressState } from "@ui/admin/progress";
import { Spinner } from "@ui/admin/spinner";
import { StatusIcon } from "@ui/admin/status-icon";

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

type Props = {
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

/** 任务进度 TaskProgress：导出、导入这类要等的任务。完成后留到手动关闭，放在 FloatingDock 里 */
export function TaskProgress({
  tasks,
  open,
  onOpenChange,
  onHistory,
  defaultCollapsed = false,
  className,
}: Props) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // 重试点完由那一行接住焦点；取消连那一行都没了，焦点放到收起按钮上
  const keep = useFocusKeep(box, () => toggle.current);

  const { title, percent, state } = summarize(tasks, collapsed);
  return (
    <FloatingPanel open={open} label="任务进度" className={className}>
      <div ref={box} {...keep} className="contents">
        <div className="flex h-12 shrink-0 items-center gap-2 pr-2 pl-4">
          <p
            role="status"
            className="min-w-0 flex-1 truncate text-ui-md font-ui-semibold text-ui-text-primary"
          >
            {title}
          </p>
          {onHistory && (
            <IconButton icon={History} label="任务记录" size="sm" onClick={onHistory} />
          )}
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
          <Progress
            label={title}
            value={percent}
            state={state}
            className="h-1"
            classNames={{ track: "rounded-none" }}
          />
        ) : (
          <ListGroup
            label="任务"
            className="max-h-75 gap-0 overflow-y-auto border-t border-ui-border-default py-1"
          >
            {tasks.map((task) => (
              <TaskRow key={task.key} task={task} />
            ))}
          </ListGroup>
        )}
      </div>
    </FloatingPanel>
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

const ICONS = {
  waiting: <Clock3 size={20} className="shrink-0 text-ui-text-secondary" />,
  running: <Spinner />,
  success: <StatusIcon tone="success" />,
  error: <StatusIcon tone="error" />,
};

function TaskRow({
  task: { name, state, description = state === "waiting" ? "排队中" : undefined, onCancel, action },
}: {
  task: Task;
}) {
  return (
    <ListRow
      leading={ICONS[state]}
      trailing={
        <>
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
        </>
      }
      className="items-center rounded-none px-4 py-2"
    >
      <p className="truncate text-ui-sm font-ui-medium text-ui-text-primary">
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
    </ListRow>
  );
}
