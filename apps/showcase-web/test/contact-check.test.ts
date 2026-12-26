import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContact, MESSAGE_MAX } from "../src/layouts/contact-check.ts";

const GOOD = {
  name: "林晓",
  email: "lin@example.com",
  size: "1-9",
  message: "想了解团队版",
  agreed: true,
};

test("都填好时没有要改的", () => {
  assert.deepEqual(checkContact(GOOD), {});
});

test("什么都没填时每一项都有原因，顺序和页面上一样", () => {
  const found = checkContact({ name: "", email: "", size: "", message: "", agreed: false });
  assert.deepEqual(Object.keys(found), ["name", "email", "size", "message", "agreed"]);
});

test("邮箱只看大概的样子", () => {
  for (const email of ["lin", "lin@", "lin@example", "@example.com", "a b@example.com"])
    assert.ok(checkContact({ ...GOOD, email }).email, email);
  assert.equal(checkContact({ ...GOOD, email: "lin+1@mail.example.com" }).email, undefined);
});

test("留言按看到的字数算，一个表情算一个字", () => {
  assert.equal(checkContact({ ...GOOD, message: "😀".repeat(MESSAGE_MAX) }).message, undefined);
  assert.match(checkContact({ ...GOOD, message: "字".repeat(MESSAGE_MAX + 3) }).message ?? "", /3/);
});
