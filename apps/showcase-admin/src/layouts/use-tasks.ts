import { useState } from "react";
import { toast } from "@/components/ui/toast";
import type { Request } from "./attempt";
import { followFocus } from "./follow-focus";
import type { Stage, Task, TaskBrief } from "./task";
import { nextId, type Place, place, placeOf, putBack, type Spot } from "./task-order.ts";
import { useLatestSave } from "./use-latest-save";

/** 交给接口的几件事，没成功时返回原因 */
export type TaskRequests = {
  /** 挪到哪一列、谁的旁边 */
  onMove: Request<[id: string, spot: Spot]>;
  onSave: Request<[id: string, brief: TaskBrief]>;
  onRemove: Request<[id: string]>;
  onRename: Request<[stage: string, title: string]>;
};

/** 一块看板的列和卡片。挪动先改画面再存，没存上就放回原处；别的等存好了再改 */
export function useTasks(
  initial: { stages: readonly Stage[]; tasks: readonly Task[] },
  { onMove, onSave, onRemove, onRename }: TaskRequests,
) {
  const [tasks, setTasks] = useState(initial.tasks);
  const [stages, setStages] = useState(initial.stages);
  const nameOf = (id: string) => tasks.find((task) => task.id === id)?.name ?? "";

  const keep = useLatestSave<Place & { name: string; spot: Spot }>(
    (id, { spot }) => onMove(id, spot),
    (id, saved, reason) => {
      followFocus(`[data-card="${id}"]`, "h3 button", () =>
        setTasks((now) => putBack(now, id, saved)),
      );
      toast.error(`“${saved.name}”没有移动：${reason}，已放回原处`);
    },
  );
  const move = (id: string, spot: Spot) => {
    const from = placeOf(tasks, id);
    const to = placeOf(place(tasks, id, spot), id);
    if (!from || !to) return;
    const name = nameOf(id);
    setTasks((now) => place(now, id, spot));
    void keep(id, { ...from, name, spot }, { ...to, name, spot });
  };

  return {
    tasks,
    stages,
    move,
    add: async (brief: TaskBrief) => {
      const id = nextId(tasks);
      const reason = await onSave(id, brief);
      if (reason) return reason;
      setTasks((now) => [...now, { ...brief, id, files: 0 }]);
    },
    save: async (id: string, brief: TaskBrief) => {
      const reason = await onSave(id, brief);
      if (reason) return reason;
      const { stage, ...rest } = brief;
      setTasks((now) => {
        const next = now.map((task) => (task.id === id ? { ...task, ...rest } : task));
        // 换了一列的，排到那一列最后
        return next.find((task) => task.id === id)?.stage === stage
          ? next
          : place(next, id, { stage });
      });
    },
    remove: async (id: string) => {
      const reason = await onRemove(id);
      if (reason) return reason;
      setTasks((now) => now.filter((task) => task.id !== id));
    },
    rename: async (id: string, title: string) => {
      const reason = await onRename(id, title);
      if (reason) return reason;
      setStages((now) => now.map((stage) => (stage.id === id ? { ...stage, title } : stage)));
    },
  };
}
