import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addTask,
  cancelTask,
  closeBoard,
  createTaskStore,
  openBoard,
  percentOf,
  restartTask,
  stepTasks,
  type TaskBoard,
  type TaskRecord,
  type TaskState,
} from "../apps/showcase-admin/src/layouts/task-store.ts";

const task = (id: string, state: TaskState, done = 0): TaskRecord => ({
  id,
  name: id,
  kind: "导出",
  state,
  total: 100,
  done,
  by: "张三",
  started: "2026-12-23 14:28",
});
const board = (...tasks: TaskRecord[]): TaskBoard => ({
  tasks,
  listed: tasks.map(({ id }) => id),
  open: true,
});
const statesOf = ({ tasks }: TaskBoard) =>
  Object.fromEntries(tasks.map(({ id, state }) => [id, state]));
const NEW = {
  id: "new",
  name: "新的",
  kind: "导出",
  total: 3,
  by: "李四",
  started: "2026-12-23 14:30",
} as const;

test("新任务先排队，记录和右下角都排最前面，并露出来", () => {
  const next = addTask(closeBoard(board(task("a", "running"))), NEW);
  assert.equal(next.tasks[0]?.state, "waiting");
  assert.deepEqual(next.listed, ["new", "a"]);
  assert.equal(next.open, true);
});

test("收走时看过结果的不再列；收走以后才做完的，露出来还能看到", () => {
  const closed = closeBoard(board(task("a", "success"), task("b", "error"), task("c", "running")));
  assert.deepEqual(closed.listed, ["c"]);
  assert.equal(closed.open, false);
  assert.deepEqual(addTask(closed, NEW).listed, ["new", "c"]);
  assert.deepEqual(openBoard(stepTasks(closed, 100)).listed, ["c"]);
  assert.equal(openBoard(closeBoard(board(task("a", "success")))).open, false);
});

test("开着的时候，做完的还列着，等人自己关", () => {
  assert.deepEqual(addTask(board(task("a", "success")), NEW).listed, ["new", "a"]);
});

test("一次做两个，先来的先做，做满了就完成", () => {
  // 新的在前，所以先来的是 c
  let now = board(task("a", "waiting"), task("b", "waiting"), task("c", "waiting"));
  now = stepTasks(now, 60);
  assert.deepEqual(statesOf(now), { a: "waiting", b: "running", c: "running" });
  now = stepTasks(stepTasks(now, 60), 60);
  assert.deepEqual(statesOf(now), { a: "waiting", b: "success", c: "success" });
  assert.equal(now.tasks[2]?.done, 100);
  assert.deepEqual(statesOf(stepTasks(now, 60)), { a: "running", b: "success", c: "success" });
});

test("取消的从右下角拿走，记录留着；已经做完的取消不了", () => {
  const next = cancelTask(board(task("a", "running", 40), task("b", "success")), "a");
  assert.deepEqual(statesOf(next), { a: "canceled", b: "success" });
  assert.deepEqual(next.listed, ["b"]);
  assert.equal(cancelTask(next, "b"), next);
  assert.equal(cancelTask(board(task("a", "waiting")), "a").open, false);
});

test("重试从头来，挪到记录最前面，在右下角不换位置", () => {
  const failed = { ...task("b", "error", 36), reason: "第 36 行不对" };
  const next = restartTask(board(task("a", "running"), failed), "b", {
    by: "李四",
    started: "2026-12-23 14:30",
  });
  assert.deepEqual(next.tasks[0], {
    ...failed,
    state: "waiting",
    done: 0,
    reason: undefined,
    by: "李四",
    started: "2026-12-23 14:30",
  });
  assert.deepEqual(next.listed, ["a", "b"]);
  // 连点第二下不起作用
  assert.equal(restartTask(next, "b", { by: "李四", started: "" }), next);
});

test("百分比：四舍五入，完成的总是 100", () => {
  assert.equal(percentOf({ ...task("a", "running", 820), total: 1284 }), 64);
  assert.equal(percentOf({ ...task("a", "success", 0), total: 0 }), 100);
  assert.equal(percentOf({ ...task("a", "waiting"), total: 0 }), 0);
});

test("没有变就不通知", () => {
  const store = createTaskStore(board(task("a", "success")));
  let told = 0;
  const stop = store.subscribe(() => {
    told += 1;
  });
  store.change((now) => cancelTask(now, "a"));
  assert.equal(told, 0);
  store.change(closeBoard);
  assert.equal(told, 1);
  stop();
  store.change(openBoard);
  assert.equal(told, 1);
});
