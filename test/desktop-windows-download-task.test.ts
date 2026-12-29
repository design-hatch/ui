import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createDownload,
  type Download,
} from "../apps/showcase-desktop/src/layouts/download-task.ts";

/** 每次下载都由测试决定什么时候报、什么时候完 */
function manual() {
  const runs: (Parameters<Download>[0] & {
    finish: (reason?: string) => void;
    fail: (error: Error) => void;
  })[] = [];
  const download: Download = (options) =>
    new Promise((finish, fail) => {
      runs.push({ ...options, finish, fail });
    });
  return { runs, download };
}
const settled = () => new Promise((done) => setTimeout(done));

test("断了以后从断开的地方接着下，抛错也算断了", async () => {
  const { runs, download } = manual();
  const task = createDownload(download, { from: 10 });
  assert.equal(runs[0]?.from, 10);
  runs[0]?.onProgress(30);
  runs[0]?.fail(new Error("offline"));
  await settled();
  assert.deepEqual(task.get(), { loaded: 30, status: "failed", failure: "网络断开了" });
  task.retry();
  task.retry();
  assert.equal(runs.length, 2);
  assert.equal(runs[1]?.from, 30);
  runs[1]?.finish();
  await settled();
  assert.equal(task.get().status, "done");
});

test("没人看着也接着下，取消以后什么都不算", async () => {
  const { runs, download } = manual();
  const task = createDownload(download);
  let times = 0;
  const leave = task.subscribe(() => times++);
  runs[0]?.onProgress(5);
  leave();
  runs[0]?.onProgress(9);
  assert.equal(times, 1);
  assert.equal(task.get().loaded, 9);
  task.cancel();
  assert.equal(runs[0]?.signal.aborted, true);
  runs[0]?.onProgress(20);
  runs[0]?.finish("晚到的原因");
  await settled();
  assert.deepEqual([task.get().loaded, task.get().status], [9, "running"]);
});
