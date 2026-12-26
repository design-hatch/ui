import assert from "node:assert/strict";
import { test } from "node:test";
import { phoneError, taxIdError } from "../apps/showcase-admin/src/layouts/settings-rules.ts";

test("手机号可以不填，空格和短横线不管", () => {
  for (const phone of ["", "  ", "13800000000", "138 0000 0000", "138-0000-0000"])
    assert.equal(phoneError(phone), undefined, phone);
});

test("手机号位数不对、不是数字的要说怎么写", () => {
  for (const phone of ["138 0000 000", "138 0000 00000", "238 0000 0000", "138 0000 000a"])
    assert.match(phoneError(phone) ?? "", /11 位手机号/, phone);
});

test("税号：15 到 20 位的数字和大写字母", () => {
  assert.equal(taxIdError("000000000000000000"), undefined);
  assert.equal(taxIdError(" "), "请输入税号");
  for (const taxId of ["0".repeat(14), "0".repeat(21), "00000000000000000a"])
    assert.match(taxIdError(taxId) ?? "", /15 到 20 位/, taxId);
});
