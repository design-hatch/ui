import assert from "node:assert/strict";
import { test } from "node:test";
import { formatSize } from "../packages/base-native/src/media/file-size.ts";

test("满 1000 进一位，从 MB 起不到 10 的带一位小数", () => {
  assert.equal(formatSize(0), "0 B");
  assert.equal(formatSize(999), "999 B");
  assert.equal(formatSize(1000), "1 KB");
  assert.equal(formatSize(820_000), "820 KB");
  assert.equal(formatSize(2_400_000), "2.4 MB");
  assert.equal(formatSize(24_000_000), "24 MB");
});

test("四舍五入以后够一位就进位，不写成 1000 KB", () => {
  assert.equal(formatSize(999_600), "1.0 MB");
  assert.equal(formatSize(9_960_000), "10 MB");
});

test("传了多少和总数用同一个单位", () => {
  assert.equal(formatSize(2_400_000, 1_400_000), "1.4 / 2.4 MB");
  assert.equal(formatSize(2_400_000, 0), "0.0 / 2.4 MB");
});
