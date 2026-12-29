import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONTENT,
  DETAIL,
  GAP,
  INSPECTOR,
  LIST,
  paneMax,
  SIDEBAR,
} from "../apps/showcase-desktop/src/layouts/pane-widths.ts";

// 数字照设计说明：侧边栏 200–280，列表 260–360，检查器 240–320；内容最窄 480，三栏里的详情 400

/** 两边都拖到头时，中间还剩多宽 */
const between = (window: number, sidebar: number, other: number) =>
  window - GAP * 2 - (sidebar && sidebar + GAP) - (other + GAP);

test("窗口够宽时，能拖到最宽", () => {
  assert.equal(paneMax(SIDEBAR, { window: 1440, rest: CONTENT }), 280);
  assert.equal(paneMax(INSPECTOR, { window: 1440, sidebar: 280, rest: CONTENT }), 320);
});

test("侧边栏和检查器都拖到头，内容也不窄于 480", () => {
  for (let window = 1024; window <= 1440; window += 8) {
    const sidebar = paneMax(SIDEBAR, { window, rest: CONTENT + GAP + INSPECTOR[0] });
    const inspector = paneMax(INSPECTOR, { window, sidebar, rest: CONTENT });
    assert.ok(between(window, sidebar, inspector) >= CONTENT, `窗口 ${window}`);
    assert.ok(sidebar >= SIDEBAR[0] && inspector >= INSPECTOR[0], `窗口 ${window}`);
  }
});

test("三栏：侧边栏和列表都拖到头，详情也不窄于 400", () => {
  // 窄于 920 侧边栏收成 80 的图标栏，窄于 790 列表和详情一次只看一个
  for (let window = 790; window <= 1440; window += 5) {
    const sidebar = window < 920 ? 80 : paneMax(SIDEBAR, { window, rest: DETAIL + GAP + LIST[0] });
    const list = paneMax(LIST, { window, sidebar, rest: DETAIL });
    assert.ok(between(window, sidebar, list) >= DETAIL, `窗口 ${window}`);
    assert.ok(list >= LIST[0], `窗口 ${window}`);
  }
});

test("连最窄都放不下时就是最窄，没有侧边栏时多出一条缝", () => {
  assert.equal(paneMax(INSPECTOR, { window: 600, sidebar: 200, rest: CONTENT }), 240);
  assert.equal(paneMax(INSPECTOR, { window: 480 + 24 + 12 + 300, rest: CONTENT }), 300);
});
