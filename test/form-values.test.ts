import assert from "node:assert/strict";
import { test } from "node:test";
import { loadNative } from "./native-source.ts";

const { committedValue, digitsOf } = await loadNative("stepper-value");
const { otpDigits } = await loadNative("otp-digits");

test("步进器只认数字，超出范围的收回来，清空了保留原来的数", () => {
  assert.equal(digitsOf("1a 2.-"), "12");
  assert.equal(committedValue(null, 5, 0, 99), 5);
  assert.equal(committedValue("", 5, 0, 99), 5);
  assert.equal(committedValue("150", 5, 0, 99), 99);
  assert.equal(committedValue("1", 5, 2, 99), 2);
});

test("验证码只取数字，不超过位数", () => {
  assert.equal(otpDigits(" 47 03-69 ", 6), "470369");
  assert.equal(otpDigits("您的验证码是 12345678", 6), "123456");
  assert.equal(otpDigits("abc", 4), "");
});
