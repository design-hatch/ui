import assert from "node:assert/strict";
import { test } from "node:test";
import { commandOf, type ListAction } from "../packages/desktop/src/parts/list-keys.ts";

/** 修饰键写成字母：s 是 Shift，c 是 Ctrl，m 是 ⌘ 或 Windows 键，a 是 ⌥ 或 Alt */
const key = (
  name: string,
  held = "",
  code = name.length === 1 ? `Key${name.toUpperCase()}` : name,
) => ({
  key: name,
  code,
  shiftKey: held.includes("s"),
  ctrlKey: held.includes("c"),
  metaKey: held.includes("m"),
  altKey: held.includes("a"),
});
const ALL = new Set<ListAction>(["open", "preview", "rename", "cut", "copy", "paste", "delete"]);
const mac = { mac: true, can: ALL };
const windows = { mac: false, can: ALL };
const onlyOpen = new Set<ListAction>(["open"]);
const act = (action: ListAction) => ({ type: "action", action });
const go = (to: string, held: { toggle?: boolean; range?: boolean } = {}) => ({
  type: "move",
  to,
  held: { toggle: false, range: false, ...held },
});

test("打开：macOS 用 ⌘O、⌘↓，Windows 用回车、Ctrl+O", () => {
  assert.deepEqual(commandOf(key("o", "m"), mac), act("open"));
  assert.deepEqual(commandOf(key("ArrowDown", "m"), mac), act("open"));
  assert.deepEqual(commandOf(key("Enter"), windows), act("open"));
  assert.deepEqual(commandOf(key("o", "c"), windows), act("open"));
});

test("改名：macOS 用回车和 F2，Windows 用 F2；不能改名的，macOS 回车也是打开", () => {
  assert.deepEqual(commandOf(key("Enter"), mac), act("rename"));
  assert.deepEqual(commandOf(key("F2"), mac), act("rename"));
  assert.deepEqual(commandOf(key("F2"), windows), act("rename"));
  assert.deepEqual(commandOf(key("Enter"), { mac: true, can: onlyOpen }), act("open"));
});

test("空格预览，没接预览就是加选；正在连着打字时算一个空格", () => {
  const space = key(" ", "", "Space");
  assert.deepEqual(commandOf(space, mac), act("preview"));
  assert.deepEqual(commandOf(space, { mac: false, can: onlyOpen }), { type: "toggle" });
  assert.deepEqual(commandOf(space, { ...mac, typing: true }), { type: "letter", letter: " " });
});

test("删除：macOS 用 ⌘⌫，Windows 用 Delete", () => {
  assert.deepEqual(commandOf(key("Backspace", "m"), mac), act("delete"));
  assert.deepEqual(commandOf(key("Delete"), windows), act("delete"));
  assert.equal(commandOf(key("Delete"), mac), null);
  assert.equal(commandOf(key("Backspace"), mac), null);
  assert.equal(commandOf(key("Backspace"), windows), null);
});

test("全选、剪切、复制、粘贴用各自系统的主修饰键，键盘布局打不出字母时照位置算", () => {
  assert.deepEqual(commandOf(key("a", "m"), mac), { type: "selectAll" });
  assert.equal(commandOf(key("a", "c"), mac), null);
  assert.equal(commandOf(key("a", "m"), windows), null);
  assert.deepEqual(commandOf(key("ф", "c", "KeyA"), windows), { type: "selectAll" });
  assert.deepEqual(commandOf(key("x", "m"), mac), act("cut"));
  assert.deepEqual(commandOf(key("c", "c"), windows), act("copy"));
  assert.deepEqual(commandOf(key("v", "c"), windows), act("paste"));
  assert.equal(commandOf(key("v", "ms"), mac), null);
});

test("方向键移动，Shift 连着选；只移动焦点：macOS 用 ⌥，Windows 用 Ctrl", () => {
  assert.deepEqual(commandOf(key("ArrowDown"), mac), go("down"));
  assert.deepEqual(commandOf(key("PageUp", "s"), windows), go("pageUp", { range: true }));
  assert.deepEqual(commandOf(key("ArrowUp", "a"), mac), go("up", { toggle: true }));
  assert.deepEqual(commandOf(key("ArrowDown", "c"), windows), go("down", { toggle: true }));
  // Ctrl 加方向键是 macOS 切换桌面，⌘↑ 是去上一层，由页面接
  assert.equal(commandOf(key("ArrowDown", "c"), mac), null);
  assert.equal(commandOf(key("ArrowUp", "m"), mac), null);
  assert.equal(commandOf(key("ArrowLeft", "a"), windows), null);
});

test("加选当前这一项：macOS 是 ⌥空格，打出来的是另一种空格；Windows 是 Ctrl+空格", () => {
  assert.deepEqual(commandOf(key("\u00a0", "a", "Space"), mac), { type: "toggle" });
  assert.deepEqual(commandOf(key(" ", "c", "Space"), windows), { type: "toggle" });
  assert.equal(commandOf(key(" ", "m", "Space"), mac), null);
});

test("打字跳转，Shift 打出来的也算；别的键照常往外传", () => {
  assert.deepEqual(commandOf(key("h"), mac), { type: "letter", letter: "h" });
  assert.deepEqual(commandOf(key("H", "s"), windows), { type: "letter", letter: "H" });
  assert.deepEqual(commandOf(key("Escape"), mac), { type: "escape" });
  for (const name of ["Tab", "F5", "Shift", "Unidentified", "constructor"])
    assert.equal(commandOf(key(name), mac), null, name);
  assert.equal(commandOf(key("k", "m"), mac), null);
});

test("页面没接的都不管", () => {
  const none = { mac: true, can: new Set<ListAction>() };
  for (const press of [key("Enter"), key("F2"), key("Backspace", "m"), key("c", "m")])
    assert.equal(commandOf(press, none), null);
});
