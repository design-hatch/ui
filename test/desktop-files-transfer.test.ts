import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bulkKeys,
  leftText,
  progressOf,
  sizeText,
  summarize,
  type Transfer,
  transferText,
} from "../apps/showcase-desktop/src/components/transfer-text.ts";

const MB = 1024 * 1024;
const item = (state: Transfer["state"], rest: Partial<Transfer> = {}): Transfer => ({
  key: state,
  name: "演示视频.mp4",
  state,
  ...rest,
});
const video = { loaded: 12.4 * MB, total: 32 * MB };
const text = (transfer: Transfer) => transferText(transfer, "上传");

test("每种状态的说明和设计稿一致", () => {
  assert.equal(text(item("waiting")), "等待中");
  assert.equal(text(item("running", { ...video, remaining: 8 })), "12.4 / 32 MB，剩余 8 秒");
  assert.equal(text(item("paused", video)), "已暂停，12.4 / 32 MB");
  assert.equal(text(item("done", video)), "已完成，32 MB");
  assert.equal(text(item("error", { ...video, error: "网络中断" })), "网络中断，已传 12.4 MB");
});

test("少给几个数字也写得通", () => {
  assert.equal(text(item("running")), "正在上传");
  assert.equal(text(item("running", { progress: 62 })), "62%");
  assert.equal(text(item("running", { progress: 99.9 })), "99%");
  assert.equal(text(item("running", { loaded: 3 * MB })), "3 MB");
  assert.equal(text(item("paused")), "已暂停");
  assert.equal(text(item("done")), "已完成");
  assert.equal(text(item("error", { loaded: 0 })), "上传失败");
  assert.equal(
    text(item("running", { detail: "第 3 页，共 12 页", ...video })),
    "第 3 页，共 12 页",
  );
});

test("不像话的数字不会写到界面上", () => {
  const bad = { loaded: Number.NaN, total: -1, remaining: Number.POSITIVE_INFINITY };
  assert.equal(text(item("running", bad)), "正在上传");
  assert.equal(progressOf(item("running", bad)), null);
  assert.equal(progressOf(item("running", { loaded: 0, total: 0 })), null);
  assert.equal(progressOf(item("running", { loaded: 40, total: 32 })), 100);
  assert.equal(text(item("running", { loaded: 40 * MB, total: 32 * MB })), "32 / 32 MB");
});

test("大小和剩余时间", () => {
  assert.equal(sizeText(0), "0 KB");
  assert.equal(sizeText(1), "1 KB");
  assert.equal(sizeText(8.6 * MB), "8.6 MB");
  assert.equal(sizeText(1.5 * 1024 * MB), "1.5 GB");
  assert.equal(leftText(0), "剩余 1 秒");
  assert.equal(leftText(59.2), "剩余 1 分钟");
  assert.equal(leftText(61), "剩余 2 分钟");
  assert.equal(leftText(3601), "剩余 2 小时");
});

test("标题先写没传完的，都结束了写结果", () => {
  const title = (...states: Transfer["state"][]) =>
    summarize(
      states.map((state) => item(state)),
      "上传",
    ).title;
  assert.equal(title("running", "waiting", "done"), "正在上传 1 个，共 3 个");
  assert.equal(title("running"), "正在上传 1 个");
  assert.equal(title("waiting", "done"), "1 个等待上传，共 2 个");
  assert.equal(title("paused", "done"), "已暂停 1 个，共 2 个");
  assert.equal(title("running", "error"), "正在上传 1 个，共 2 个，1 个失败");
  assert.equal(title("done", "done", "done"), "3 个已完成");
  assert.equal(title("done", "done", "error"), "2 个已完成，1 个失败");
  assert.equal(title("error"), "1 个失败");
  assert.equal(title(), "没有正在上传的");
});

test("全部成功才算可以自己收起", () => {
  assert.equal(summarize([item("done")], "上传").succeeded, true);
  assert.equal(summarize([item("done"), item("error")], "上传").succeeded, false);
  assert.equal(summarize([item("done"), item("error")], "上传").over, true);
  assert.equal(summarize([item("done"), item("paused")], "上传").over, false);
  assert.equal(summarize([], "上传").succeeded, false);
});

test("对全部的操作只带上有用的那几项", () => {
  const all = (["waiting", "running", "paused", "done", "error"] as const).map((s) => item(s));
  assert.deepEqual(bulkKeys(all), {
    pause: ["waiting", "running"],
    resume: ["paused"],
    retry: ["error"],
    cancel: ["waiting", "running", "paused"],
  });
});
