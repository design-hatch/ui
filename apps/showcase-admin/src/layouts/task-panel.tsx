import { useEffect, useRef, useState } from "react";
import { FloatingDock } from "@ui/admin/floating-dock";
import { toast } from "@ui/admin/toast";
import { type Task, TaskProgress } from "../components/task-progress";
import { isActive, percentOf, type TaskBoard, type TaskRecord } from "./task-store.ts";

export type TaskActions = {
  onCancel: (task: TaskRecord) => void;
  /** 重试，过期的重新导出 */
  onRestart: (task: TaskRecord) => void;
  /** 下载导出的文件 */
  onDownload: (task: TaskRecord) => void;
  /** 看导入的结果 */
  onResult: (task: TaskRecord) => void;
};

const count = (value: number) => value.toLocaleString("en-US");

/** 做到哪了。失败时写原因，排队时由组件写“排队中” */
const describe = ({ state, reason, done, total }: TaskRecord) =>
  state === "error"
    ? reason
    : state === "running"
      ? `${count(done)} / ${count(total)} 行`
      : state === "success"
        ? `${count(total)} 行`
        : undefined;

/** 右下角的任务进度。放在应用最外层，换页面时还在；收走以后任务照常进行，做完了用轻提示说一声 */
export function TaskPanel({
  board,
  onClose,
  onHistory,
  onCancel,
  onRestart,
  onDownload,
  onResult,
}: TaskActions & {
  board: TaskBoard;
  onClose: () => void;
  /** 去任务记录 */
  onHistory: () => void;
}) {
  const { tasks, open } = board;
  const before = useRef(tasks);
  useEffect(() => {
    const was = new Map(before.current.map((task) => [task.id, task]));
    before.current = tasks;
    if (open) return;
    for (const task of tasks) {
      const last = was.get(task.id);
      if (!last || !isActive(last)) continue;
      if (task.state === "success") toast.success(`“${task.name}”完成了，在任务记录里能看到`);
      if (task.state === "error") toast.error(`“${task.name}”没有完成：${task.reason}`);
    }
  }, [tasks, open]);

  // 收起的动画播完之前，还是刚才那几个
  const [shown, setShown] = useState(board);
  if (open && shown !== board) setShown(board);

  const toTask = (task: TaskRecord): Task => ({
    key: task.id,
    name: task.name,
    state: task.state === "canceled" || task.state === "expired" ? "error" : task.state,
    description: describe(task),
    progress: percentOf(task),
    onCancel: task.state === "running" ? () => onCancel(task) : undefined,
    action:
      task.state === "error"
        ? { label: "重试", onClick: () => onRestart(task) }
        : task.state !== "success"
          ? undefined
          : task.kind === "导出"
            ? { label: "下载", onClick: () => onDownload(task) }
            : { label: "看结果", onClick: () => onResult(task) },
  });
  return (
    <FloatingDock>
      <TaskProgress
        tasks={shown.listed.flatMap((id) => {
          const task = shown.tasks.find((one) => one.id === id);
          return task ? toTask(task) : [];
        })}
        open={open}
        onOpenChange={onClose}
        onHistory={onHistory}
      />
    </FloatingDock>
  );
}
