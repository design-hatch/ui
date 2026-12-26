import { useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { downloadTask, restart, TASKS } from "../../samples/tasks";
import { type TaskActions, TaskPanel } from "../task-panel";
import { cancelTask, closeBoard, type TaskRecord } from "../task-store";
import { useGo } from "./use-go";

export const useTasks = () => useSyncExternalStore(TASKS.subscribe, TASKS.read);

/** 右下角和任务记录里的操作是同一套 */
export function useTaskActions(): TaskActions {
  const go = useGo();
  return {
    onCancel: ({ id, name }: TaskRecord) => {
      TASKS.change((board) => cancelTask(board, id));
      toast.success(`已取消“${name}”`);
    },
    onRestart: restart,
    onDownload: downloadTask,
    onResult: () => go("数据_导入结果"),
  };
}

/** 接在路由外层，见 router.tsx：换一屏时它不重来 */
export function Tasks() {
  const go = useGo();
  return (
    <TaskPanel
      board={useTasks()}
      onClose={() => TASKS.change(closeBoard)}
      onHistory={() => go("数据_任务记录")}
      {...useTaskActions()}
    />
  );
}
