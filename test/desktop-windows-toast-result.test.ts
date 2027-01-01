import assert from "node:assert/strict";
import { test } from "node:test";
import { putResult } from "../packages/desktop/src/parts/toast-result.ts";

/** 和 Base UI 的一样：add 带着已有的 id 是原地换，没有的是新加 */
function setup(...ids: string[]) {
  const shown = new Map(ids.map((id) => [id, "正在上传…"]));
  const manager = {
    add({ id = `new-${shown.size}`, title }: { id?: string; title: string }) {
      shown.set(id, title);
      return id;
    },
    close: (id: string) => void shown.delete(id),
  };
  return { shown, manager };
}
const FAILED = { title: "上传失败，请重试" };

test("还看得见的原地换", () => {
  const { shown, manager } = setup("a", "b");
  assert.equal(putResult(manager, new Set(), "a", FAILED), "a");
  assert.deepEqual(
    [...shown],
    [
      ["a", FAILED.title],
      ["b", "正在上传…"],
    ],
  );
});

test("已经关掉的，另外出一条", () => {
  const { shown, manager } = setup();
  putResult(manager, new Set(), "a", FAILED);
  assert.deepEqual([...shown.values()], [FAILED.title]);
});

test("被挤出去看不见的，收掉旧的，当成最新的一条", () => {
  const { shown, manager } = setup("a", "b", "c", "d");
  const id = putResult(manager, new Set(["a"]), "a", FAILED);
  assert.notEqual(id, "a");
  assert.equal(shown.has("a"), false);
  assert.deepEqual([...shown].at(-1), [id, FAILED.title]);
});
