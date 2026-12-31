import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isLabelCollapsed,
  spokenLabel,
} from "../packages/base-native/src/input/internal/label-state.ts";

const empty = { empty: true, active: false };

test("没填也没在填，标签留在输入的位置上", () => {
  assert.equal(isLabelCollapsed(empty), true);
  assert.equal(isLabelCollapsed({ ...empty, placeholder: "请输入" }), true);
});

test("填了或正在填，标签让开", () => {
  assert.equal(isLabelCollapsed({ empty: false, active: false }), false);
  assert.equal(isLabelCollapsed({ empty: true, active: true }), false);
  assert.equal(isLabelCollapsed({ empty: false, active: true }), false);
});

test("出错或禁用时，有提示文字才让开", () => {
  assert.equal(isLabelCollapsed({ ...empty, error: "请填写", placeholder: "请输入" }), false);
  assert.equal(isLabelCollapsed({ ...empty, disabled: true, placeholder: "请输入" }), false);
  assert.equal(isLabelCollapsed({ ...empty, error: "请填写" }), true);
  assert.equal(isLabelCollapsed({ ...empty, disabled: true }), true);
});

test("错误文字或提示文字是空的，当作没有", () => {
  assert.equal(isLabelCollapsed({ ...empty, error: "", placeholder: "请输入" }), true);
  assert.equal(isLabelCollapsed({ ...empty, error: "请填写", placeholder: "" }), true);
});

test("读屏念的名字：要求跟在标签后面，没有就只念标签", () => {
  assert.equal(spokenLabel("手机号", "必填"), "手机号，必填");
  assert.equal(spokenLabel("手机号"), "手机号");
  assert.equal(spokenLabel("手机号", ""), "手机号");
});
