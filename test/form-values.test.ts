import assert from "node:assert/strict";
import { test } from "node:test";
import { loadBase } from "./base-native-source.ts";

const { committedValue, digitsOf } = await loadBase("stepper-value");
const { otpDigits } = await loadBase("otp-digits");
const { steppedRating } = await loadBase("rating-value");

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

test("评分读屏调一档，打过分以后退不回未评分", () => {
  assert.equal(steppedRating(0, 1, 5), 1);
  assert.equal(steppedRating(0, -1, 5), undefined);
  assert.equal(steppedRating(1, -1, 5), undefined);
  assert.equal(steppedRating(5, 1, 5), undefined);
  assert.equal(steppedRating(3, -1, 5), 2);
});
