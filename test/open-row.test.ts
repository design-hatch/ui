import assert from "node:assert/strict";
import { test } from "node:test";
import {
  claimRow,
  closeOpenRow,
  type OpenRow,
  releaseRow,
  touchRow,
} from "../packages/base-native/src/list/open-row.ts";

/** 收回时像真的一行那样让出位置 */
function makeRow() {
  let closed = 0;
  const row: OpenRow = {
    close: () => {
      closed += 1;
      releaseRow(row);
    },
  };
  return { row, closed: () => closed };
}

test("展开另一行时收回前一行，同一行再展开不收", () => {
  const [a, b] = [makeRow(), makeRow()];
  claimRow(a.row);
  claimRow(a.row);
  assert.equal(a.closed(), 0);
  claimRow(b.row);
  assert.deepEqual([a.closed(), b.closed()], [1, 0]);
  closeOpenRow();
  assert.equal(b.closed(), 1);
  closeOpenRow();
  assert.equal(b.closed(), 1);
});

test("按在展开的那一行里不收，按在别的行上就收", async () => {
  const [a, b] = [makeRow(), makeRow()];
  claimRow(a.row);
  touchRow(a.row);
  // 外层的列表紧接着收到同一次按下
  closeOpenRow();
  assert.equal(a.closed(), 0);
  await Promise.resolve();
  touchRow(b.row);
  assert.equal(a.closed(), 1);
});

test("不是正展开的那一行，放手不影响别的", () => {
  const [a, b] = [makeRow(), makeRow()];
  claimRow(a.row);
  releaseRow(b.row);
  closeOpenRow();
  assert.equal(a.closed(), 1);
});
