import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  setSpokenText,
  spokenStateOn,
} from "../packages/base-native/src/accessibility/internal/spoken-text.ts";

afterEach(() => setSpokenText({}));

test("iOS：忙碌和展开改成自己念，不交给系统", () => {
  assert.deepEqual(spokenStateOn("ios", { disabled: true, busy: true }), {
    accessibilityState: { disabled: true },
    accessibilityValue: { text: "进行中" },
  });
  assert.deepEqual(spokenStateOn("ios", { expanded: true }).accessibilityValue, {
    text: "已展开",
  });
  assert.deepEqual(spokenStateOn("ios", { expanded: false }).accessibilityValue, {
    text: "已收起",
  });
});

test("iOS：当前的内容念在前面，没有可念的就不传", () => {
  assert.deepEqual(spokenStateOn("ios", { expanded: false }, "2026 年 12 月").accessibilityValue, {
    text: "2026 年 12 月，已收起",
  });
  assert.equal(spokenStateOn("ios", { selected: true }).accessibilityValue, undefined);
  // 没说展开没有的，不念“已收起”
  assert.equal(spokenStateOn("ios", { busy: false }).accessibilityValue, undefined);
});

test("Android：状态原样交给系统，只念当前的内容", () => {
  assert.deepEqual(spokenStateOn("android", { disabled: false, busy: true, expanded: true }), {
    accessibilityState: { disabled: false, busy: true, expanded: true },
    accessibilityValue: undefined,
  });
  assert.deepEqual(spokenStateOn("android", { busy: true }, "3 项").accessibilityValue, {
    text: "3 项",
  });
});

test("默认念的文字可以换，没写的几项用默认的", () => {
  setSpokenText({ busy: "Loading" });
  assert.deepEqual(spokenStateOn("ios", { busy: true }).accessibilityValue, { text: "Loading" });
  assert.deepEqual(spokenStateOn("ios", { expanded: true }).accessibilityValue, {
    text: "已展开",
  });
  setSpokenText({ expanded: "Expanded", collapsed: "Collapsed" });
  assert.deepEqual(spokenStateOn("ios", { busy: true }).accessibilityValue, { text: "进行中" });
  assert.deepEqual(spokenStateOn("ios", { expanded: false }).accessibilityValue, {
    text: "Collapsed",
  });
});
