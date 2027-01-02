import assert from "node:assert/strict";
import { test } from "node:test";
import { fitGroups, fitTools } from "../packages/desktop/src/parts/toolbar-fit.ts";

/** 图标按钮的宽，界面上是量出来的 */
const BUTTON = 32;
const tool = (key: string, pinned?: boolean) => ({ key, pinned });
const keys = (tools: readonly { key: string }[]) => tools.map(({ key }) => key).join("");
const fit = (names: string, room: number, pinned = "") => {
  const all = [...names].map((key) => tool(key));
  const result = fitTools([...all, ...[...pinned].map((key) => tool(key, true))], {
    room,
    button: BUTTON,
  });
  return [keys(result.shown), keys(result.hidden), keys(result.pinned)];
};

test("四个工具一共 142 宽，刚好放得下时不出现“更多”", () => {
  assert.deepEqual(fit("abcd", 142), ["abcd", "", ""]);
  assert.deepEqual(fit("abcd", 1000), ["abcd", "", ""]);
  assert.deepEqual(fit("abcd", Infinity), ["abcd", "", ""]);
});

test("差一点放不下时，从最后一个往前收，“更多”占一个位置", () => {
  assert.deepEqual(fit("abcd", 141), ["ab", "cd", ""]);
  // 108 = 3 个按钮的宽：两个工具加“更多”
  assert.deepEqual(fit("abcd", 108), ["ab", "cd", ""]);
  assert.deepEqual(fit("abcd", 107), ["a", "bcd", ""]);
  assert.deepEqual(fit("abcd", 74), ["a", "bcd", ""]);
  assert.deepEqual(fit("abcd", 73), ["", "abcd", ""]);
});

test("一共只有一个工具时不换成“更多”，两个一样宽", () => {
  assert.deepEqual(fit("a", 20), ["a", "", ""]);
  assert.deepEqual(fit("a", 20, "x"), ["a", "", "x"]);
});

test("留着的不收，它占的宽先扣掉", () => {
  assert.deepEqual(fit("abcd", 176, "x"), ["abcd", "", "x"]);
  assert.deepEqual(fit("abcd", 175, "x"), ["ab", "cd", "x"]);
  assert.deepEqual(fit("abcd", 0, "x"), ["", "abcd", "x"]);
  assert.deepEqual(fit("", 0, "x"), ["", "", "x"]);
});

test("宽度是 0、负数，或者没有工具，也不出错", () => {
  assert.deepEqual(fit("ab", 0), ["", "ab", ""]);
  assert.deepEqual(fit("ab", -500), ["", "ab", ""]);
  assert.deepEqual(fit("", 0), ["", "", ""]);
  assert.deepEqual(fit("", -500), ["", "", ""]);
});

const editor = [
  { key: "history", tools: [tool("u"), tool("r")] },
  { key: "style", content: "正文" },
  { key: "text", tools: [tool("b"), tool("i"), tool("s"), tool("t")] },
  { key: "list", tools: [tool("1"), tool("2"), tool("3")] },
];
/** 去掉段落样式自己的宽：内边距 16，三条线 51，九个按钮 288，同一组里的间隔 12 */
const FULL = 16 + 3 * 17 + 9 * BUTTON + 6 * 2;
const fitEditor = (room: number, always = false) => {
  const { groups, hidden } = fitGroups<ReturnType<typeof tool>, (typeof editor)[number]>(
    editor,
    { room, button: BUTTON },
    always,
  );
  return [groups.map(({ group, tools }) => `${group.key}:${keys(tools)}`).join(" "), keys(hidden)];
};

test("悬浮工具条：全放得下时一组不少", () => {
  assert.deepEqual(fitEditor(FULL), ["history:ur style: text:bist list:123", ""]);
  // 一直有“更多”时，它占的 40 要先留出来
  assert.deepEqual(fitEditor(FULL + 40, true), ["history:ur style: text:bist list:123", ""]);
  assert.deepEqual(fitEditor(FULL + 39, true), ["history:ur style: text:bist list:12", "3"]);
});

test("悬浮工具条：放不下时从最后一组往前收，整组没了线也不画", () => {
  assert.deepEqual(fitEditor(FULL - 1), ["history:ur style: text:bist list:1", "23"]);
  assert.deepEqual(fitEditor(FULL - 100), ["history:ur style: text:bis", "t123"]);
});

test("悬浮工具条：再窄也留着段落样式", () => {
  assert.deepEqual(fitEditor(0), ["style:", "urbist123"]);
});

test("空的一组不算，也不画它的线", () => {
  const { groups, hidden } = fitGroups(
    [
      { key: "none", tools: [] },
      { key: "one", tools: [tool("a")] },
    ],
    { room: 48, button: BUTTON },
  );
  assert.deepEqual([groups.map(({ group }) => group.key), hidden], [["one"], []]);
});

test("应用把控件调高，按钮变宽以后，按量到的宽算", () => {
  const all = [..."abcd"].map((key) => tool(key));
  const shown = (room: number) => keys(fitTools(all, { room, button: 40 }).shown);
  assert.equal(shown(4 * 40 + 3 * 2 + 8), "abcd");
  assert.equal(shown(4 * 40 + 3 * 2 + 7), "ab");
});
