import assert from "node:assert/strict";
import { test } from "node:test";
import { attempt } from "../apps/showcase-admin/src/layouts/attempt.ts";

test("做成了没有原因，没做成返回原因，抛出的错误也接住", async () => {
  assert.equal(await attempt(async () => {}), undefined);
  assert.equal(await attempt(async () => "名称重复了"), "名称重复了");
  assert.equal(
    await attempt(async () => {
      throw new Error("500");
    }),
    "没有成功，请检查网络后重试",
  );
});
