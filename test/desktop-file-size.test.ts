import assert from "node:assert/strict";
import { test } from "node:test";
import { fileSize, KB, MB } from "../apps/showcase-desktop/src/layouts/file-size.ts";

test("KB 不带小数，大的留一位", () => {
  assert.equal(fileSize(0), "0 KB");
  assert.equal(fileSize(1), "1 KB");
  assert.equal(fileSize(86 * KB), "86 KB");
  assert.equal(fileSize(2.4 * MB), "2.4 MB");
  assert.equal(fileSize(1.25 * 1024 * MB), "1.3 GB");
});

test("差一点到下一个单位的，写成下一个单位", () => {
  assert.equal(fileSize(1023 * KB), "1023 KB");
  assert.equal(fileSize(MB - 1), "1 MB");
  assert.equal(fileSize(1024 * MB - 1), "1 GB");
});
