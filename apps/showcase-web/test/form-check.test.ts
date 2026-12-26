import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSignIn, checkSignUp } from "../src/layouts/account-check.ts";
import { checkEventSignUp, QUESTION_MAX } from "../src/layouts/event-check.ts";
import {
  checkEmail,
  checkNewPassword,
  checkPhone,
  formatPhone,
  phoneDigits,
} from "../src/layouts/form-check.ts";

test("邮箱没填和写得不完整，说的不一样", () => {
  assert.equal(checkEmail("", "请写上邮箱，我们回信到这里"), "请写上邮箱，我们回信到这里");
  assert.match(checkEmail("lin@example") ?? "", /不完整/);
  assert.equal(checkEmail("lin@example.com"), undefined);
});

test("新密码缺什么就说什么", () => {
  assert.equal(checkNewPassword("river-2026"), undefined);
  assert.match(checkNewPassword("") ?? "", /请设/);
  assert.match(checkNewPassword("abc123") ?? "", /8 位/);
  assert.match(checkNewPassword("20262026") ?? "", /字母/);
  assert.match(checkNewPassword("river-river") ?? "", /数字/);
});

test("手机号里的空格、横线和国家码不影响，说清差几位", () => {
  for (const phone of ["13800000000", "138 0000 0000", "138-0000-0000", "+86 138 0000 0000"])
    assert.equal(checkPhone(phone), undefined, phone);
  assert.equal(phoneDigits("+86 138 0000 0000"), "13800000000");
  assert.equal(checkPhone("138 0000 000"), "少了一位，请检查一下");
  assert.equal(checkPhone("138 0000 00000"), "多了一位，请检查一下");
  assert.equal(checkPhone("138"), "少了 8 位，请检查一下");
  assert.match(checkPhone("238 0000 0000") ?? "", /1 开头/);
  assert.match(checkPhone("还没有") ?? "", /请写上/);
});

test("手机号排成 3-4-4，位数不对的原样留着", () => {
  assert.equal(formatPhone("13800000000"), "138 0000 0000");
  assert.equal(formatPhone("+8613800000000"), "138 0000 0000");
  assert.equal(formatPhone("1380000"), "1380000");
  assert.equal(formatPhone(""), "");
});

test("登录不检查密码的样子，注册才检查", () => {
  assert.deepEqual(checkSignIn({ email: "lin@example.com", password: "1", remember: false }), {});
  const found = checkSignUp({ name: "", email: "", password: "1", agreed: false });
  assert.deepEqual(Object.keys(found), ["name", "email", "password", "agreed"]);
});

test("报名时想问的问题可以不写，写了不能太长", () => {
  const good = { name: "周宁", phone: "13800000000", people: "1", question: "", agreed: true };
  assert.deepEqual(checkEventSignUp(good), {});
  const long = checkEventSignUp({ ...good, question: "字".repeat(QUESTION_MAX + 2) });
  assert.match(long.question ?? "", /2/);
});
