import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import {
  createToastQueue,
  TOAST_STAY,
  toastRaise,
} from "../packages/base-native/src/overlay/internal/toast-queue.ts";

function setup(context: TestContext) {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const spoken: string[] = [];
  const queue = createToastQueue((message) => spoken.push(message));
  return {
    ...queue,
    spoken,
    wait: (time: number) => context.mock.timers.tick(time),
    shown: () => queue.current()?.message,
  };
}

test("停够时间自己收起，新的顶掉旧的并重新计时", (context) => {
  const { toast, wait, shown } = setup(context);
  toast.success("一");
  wait(TOAST_STAY - 1);
  assert.equal(shown(), "一");
  toast.error("二");
  assert.equal(shown(), "二");
  wait(TOAST_STAY - 1);
  assert.equal(shown(), "二");
  wait(1);
  assert.equal(shown(), undefined);
});

test("进行中的一直留着，结束时换成结果", (context) => {
  const { toast, wait, shown } = setup(context);
  const task = toast.loading("上传中");
  wait(TOAST_STAY * 10);
  assert.equal(shown(), "上传中");
  task.success("已上传");
  assert.equal(shown(), "已上传");
  wait(TOAST_STAY);
  assert.equal(shown(), undefined);
});

test("别的结果停完以后，没结束的任务再出现；几个任务时显示最后一个", (context) => {
  const { toast, wait, shown } = setup(context);
  const first = toast.loading("任务一");
  const second = toast.loading("任务二");
  assert.equal(shown(), "任务二");
  toast.text("已复制");
  assert.equal(shown(), "已复制");
  wait(TOAST_STAY);
  assert.equal(shown(), "任务二");
  second.dismiss();
  assert.equal(shown(), "任务一");
  first.dismiss();
  assert.equal(shown(), undefined);
});

test("每出现一条念一次，任务再出现时不重复念", (context) => {
  const { toast, wait, spoken } = setup(context);
  const task = toast.loading("上传中");
  toast.text("已复制");
  wait(TOAST_STAY);
  task.error("没成功");
  assert.deepEqual(spoken, ["上传中", "已复制", "没成功"]);
});

test("取消订阅以后不再通知", (context) => {
  const { toast, subscribe } = setup(context);
  let times = 0;
  const stop = subscribe(() => times++);
  toast.text("一");
  assert.equal(times, 1);
  stop();
  toast.text("二");
  assert.equal(times, 1);
});

test("键盘弹出时停在它上面，本来就在上面的不动", () => {
  assert.equal(toastRaise({ covered: 336, rest: 130, clear: 24 }), 230);
  assert.equal(toastRaise({ covered: 60, rest: 130, clear: 24 }), 0);
  assert.equal(toastRaise({ covered: 0, rest: 130, clear: 24 }), 0);
});
