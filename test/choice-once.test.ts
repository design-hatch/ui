import assert from "node:assert/strict";
import { test } from "node:test";
import { createChoiceOnce } from "../packages/base-native/src/overlay/internal/choice-once.ts";

test("收完才执行，只执行一次", () => {
  const choice = createChoiceOnce();
  const done: string[] = [];
  assert.equal(
    choice.pick(() => done.push("删除")),
    true,
  );
  assert.deepEqual(done, []);
  choice.finish();
  choice.finish();
  assert.deepEqual(done, ["删除"]);
});

test("正在收起时又点了别的，只算第一次；下一次打开能重新选", () => {
  const choice = createChoiceOnce();
  const done: string[] = [];
  choice.pick(() => done.push("一"));
  assert.equal(
    choice.pick(() => done.push("二")),
    false,
  );
  choice.finish();
  choice.pick(() => done.push("三"));
  choice.finish();
  assert.deepEqual(done, ["一", "三"]);
});

test("没选就收起什么都不做；收起到一半又打开，之前选的不算", () => {
  const choice = createChoiceOnce();
  const done: string[] = [];
  choice.finish();
  choice.pick(() => done.push("一"));
  choice.reset();
  choice.pick(() => done.push("二"));
  choice.finish();
  assert.deepEqual(done, ["二"]);
});
