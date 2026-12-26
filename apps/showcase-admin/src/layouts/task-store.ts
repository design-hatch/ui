// 导入、导出这类要等的任务，不依赖界面，测试直接加载这个文件。
// 右下角的进度和任务记录看的是同一份，换页面不会断

export type TaskState = "waiting" | "running" | "success" | "error" | "canceled" | "expired";

export type TaskRecord = {
  id: string;
  /** 例如“导出报表” */
  name: string;
  kind: "导出" | "导入";
  /** expired 是文件过了保留的时间，不能再下载 */
  state: TaskState;
  /** 一共多少行，做好了多少行 */
  total: number;
  done: number;
  /** 为什么失败 */
  reason?: string;
  /** 谁发起的 */
  by: string;
  /** 哪时开始的，写成 2026-12-23 14:28 */
  started: string;
};

export type TaskBoard = {
  /** 全部任务，新的在前 */
  tasks: readonly TaskRecord[];
  /** 右下角列着哪几个，按先后 */
  listed: readonly string[];
  /** 右下角这一块开着没有 */
  open: boolean;
};

export type NewTask = Pick<TaskRecord, "id" | "name" | "kind" | "total" | "by" | "started">;

/** 还没做完，不管开始了没有 */
export const isActive = ({ state }: TaskRecord) => state === "waiting" || state === "running";
export const percentOf = ({ state, done, total }: TaskRecord) =>
  state === "success" ? 100 : total > 0 ? Math.round((done / total) * 100) : 0;

const patch = (board: TaskBoard, id: string, change: Partial<TaskRecord>): TaskBoard => ({
  ...board,
  tasks: board.tasks.map((task) => (task.id === id ? { ...task, ...change } : task)),
});

/** 开始一个新的：先排队，列在最前面，右下角露出来 */
export const addTask = (board: TaskBoard, task: NewTask): TaskBoard => ({
  tasks: [{ ...task, state: "waiting", done: 0 }, ...board.tasks],
  listed: [task.id, ...board.listed],
  open: true,
});

/** 重试、重新导出：从头再来，还是原来那一条，算作刚开始的 */
export function restartTask(
  board: TaskBoard,
  id: string,
  { by, started }: Pick<TaskRecord, "by" | "started">,
): TaskBoard {
  const task = board.tasks.find((one) => one.id === id);
  // 连点两下时，第二下已经在排队了
  if (!task || isActive(task)) return board;
  const next: TaskRecord = { ...task, state: "waiting", done: 0, reason: undefined, by, started };
  const { listed } = board;
  return {
    tasks: [next, ...board.tasks.filter((one) => one.id !== id)],
    // 已经列着的不换位置，免得点完整块跳一下
    listed: listed.includes(id) ? listed : [id, ...listed],
    open: true,
  };
}

/** 取消：右下角不再列它，记录里留着。刚好已经做完的不管 */
export function cancelTask(board: TaskBoard, id: string): TaskBoard {
  const task = board.tasks.find((one) => one.id === id);
  if (!task || !isActive(task)) return board;
  const listed = board.listed.filter((one) => one !== id);
  return {
    ...patch(board, id, { state: "canceled" }),
    listed,
    open: board.open && listed.length > 0,
  };
}

/** 收走右下角这一块，任务照常进行。看过结果的下次不再列，没做完的下次接着列 */
export const closeBoard = (board: TaskBoard): TaskBoard => ({
  ...board,
  listed: board.listed.filter((id) => board.tasks.some((task) => task.id === id && isActive(task))),
  open: false,
});
export const openBoard = (board: TaskBoard): TaskBoard => ({
  ...board,
  open: board.listed.length > 0,
});

/** 一次最多同时做几个，其余的等着 */
const TOGETHER = 2;

/** 往前走一步，每个走 rows 行。先开始的先做 */
export function stepTasks(board: TaskBoard, rows: number): TaskBoard {
  let free = TOGETHER - board.tasks.filter(({ state }) => state === "running").length;
  const starting = new Set(
    board.tasks
      .filter(({ state }) => state === "waiting")
      .toReversed()
      .filter(() => free-- > 0)
      .map(({ id }) => id),
  );
  return {
    ...board,
    tasks: board.tasks.map((task) => {
      if (starting.has(task.id)) return { ...task, state: "running" };
      if (task.state !== "running") return task;
      const done = Math.min(task.total, task.done + rows);
      return { ...task, done, state: done >= task.total ? "success" : "running" };
    }),
  };
}

export type TaskStore = ReturnType<typeof createTaskStore>;

/** 放在模块里，不放在页面里。给 useSyncExternalStore 用 */
export function createTaskStore(first: TaskBoard) {
  let board = first;
  const listeners = new Set<() => void>();
  return {
    read: () => board,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    change: (how: (board: TaskBoard) => TaskBoard) => {
      const next = how(board);
      if (next === board) return;
      board = next;
      for (const listener of listeners) listener();
    },
  };
}
