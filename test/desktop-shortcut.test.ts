import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ariaShortcut,
  belongsTo,
  type KeyPress,
  matchesShortcut,
  readKeys,
  sameShortcut,
  shortcutKeys,
  shortcutText,
  writeShortcut,
} from "../packages/desktop/src/parts/shortcut-keys.ts";

const press = (key: string, code: string, held: Partial<KeyPress> = {}): KeyPress => ({
  key,
  code,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...held,
});

test("macOS 按 ⌃⌥⇧⌘ 的顺序写符号，Windows 写全键名", () => {
  assert.equal(shortcutText("mod+shift+k", "mac"), "⇧⌘K");
  assert.equal(shortcutText("shift+mod+k", "mac"), "⇧⌘K");
  assert.equal(shortcutText("mod+ctrl+alt+shift+k", "mac"), "⌃⌥⇧⌘K");
  assert.equal(shortcutText("mod+shift+k", "windows"), "Ctrl+Shift+K");
  assert.equal(shortcutText("shift+alt+mod+k", "windows"), "Ctrl+Alt+Shift+K");
  assert.deepEqual(shortcutKeys("mod+backspace", "mac"), ["⌘", "⌫"]);
  assert.deepEqual(shortcutKeys("pageup", "mac"), ["Page Up"]);
  assert.deepEqual(shortcutKeys("f2", "windows"), ["F2"]);
});

test("最后一个加号是键：放大写成 mod++", () => {
  assert.deepEqual(shortcutKeys("mod++", "mac"), ["⌘", "+"]);
  assert.deepEqual(shortcutKeys("mod++", "windows"), ["Ctrl", "+"]);
  assert.deepEqual(shortcutKeys("+", "mac"), ["+"]);
  const zoom = "mod++";
  // 主键盘上要按着 ⇧，也认不按 ⇧ 的 ⌘=；小键盘的加号不用
  assert.ok(matchesShortcut(press("+", "Equal", { metaKey: true, shiftKey: true }), zoom, "mac"));
  assert.ok(matchesShortcut(press("=", "Equal", { metaKey: true }), zoom, "mac"));
  assert.ok(matchesShortcut(press("+", "NumpadAdd", { ctrlKey: true }), zoom, "windows"));
  assert.ok(!matchesShortcut(press("-", "Minus", { metaKey: true }), zoom, "mac"));
});

test("两边的键不一样时写成对象，没写的那边没有快捷键", () => {
  const rename = { mac: "enter", windows: "f2" };
  assert.equal(shortcutText(rename, "mac"), "⏎");
  assert.equal(shortcutText(rename, "windows"), "F2");
  assert.deepEqual(shortcutKeys({ mac: "mod+q" }, "windows"), []);
  assert.equal(ariaShortcut({ mac: "mod+q" }, "windows"), undefined);
  assert.ok(!matchesShortcut(press("q", "KeyQ", { ctrlKey: true }), { mac: "mod+q" }, "windows"));
});

test("mod 按平台认，多按或少按修饰键都不算", () => {
  const save = "mod+s";
  assert.ok(matchesShortcut(press("s", "KeyS", { metaKey: true }), save, "mac"));
  assert.ok(!matchesShortcut(press("s", "KeyS", { ctrlKey: true }), save, "mac"));
  assert.ok(matchesShortcut(press("s", "KeyS", { ctrlKey: true }), save, "windows"));
  assert.ok(!matchesShortcut(press("S", "KeyS", { metaKey: true, shiftKey: true }), save, "mac"));
  assert.ok(matchesShortcut(press("S", "KeyS", { metaKey: true }), save, "mac"), "开着大写锁定");
});

test("按着 ⌥、⇧ 或者开着中文输入法时按位置认", () => {
  const open = "mod+alt+o";
  assert.ok(matchesShortcut(press("ø", "KeyO", { metaKey: true, altKey: true }), open, "mac"));
  assert.ok(
    matchesShortcut(press("!", "Digit1", { metaKey: true, shiftKey: true }), "mod+shift+1", "mac"),
  );
  assert.ok(
    matchesShortcut(press("Dead", "KeyE", { metaKey: true, altKey: true }), "mod+alt+e", "mac"),
  );
  assert.ok(matchesShortcut(press("，", "Comma", { metaKey: true }), "mod+,", "mac"));
  // 键盘布局不是 QWERTY 时，写着什么字母就按什么字母
  assert.ok(matchesShortcut(press("a", "KeyQ", { metaKey: true }), "mod+a", "mac"));
});

test("键盘布局不是美式的：键帽上写着什么就是什么，不会同时算成美式那个位置上的键", () => {
  const all = ["w", "m", "v", "e", "q", ",", ".", "/", "-", "+", "]", "[", ";", "'", "1"];
  for (const [layout, key, code, wanted] of [
    ["德沃夏克", ",", "KeyW", ","],
    ["德沃夏克", ".", "KeyE", "."],
    ["德沃夏克", "-", "Quote", "-"],
    ["德沃夏克", "w", "Comma", "w"],
    ["法语", ",", "KeyM", ","],
    ["法语", "m", "Semicolon", "m"],
    ["法语", "&", "Digit1", "1"],
    ["德语", "-", "Slash", "-"],
    ["德语", "+", "BracketRight", "+"],
    // 打不出拉丁字母的，按位置认
    ["俄语", "ц", "KeyW", "w"],
    // 键帽上两种都印着，要的是拉丁字母
    ["希腊语", ";", "KeyQ", "q"],
  ] as const)
    for (const platform of ["mac", "windows"] as const) {
      const event = press(key, code, platform === "mac" ? { metaKey: true } : { ctrlKey: true });
      const hits = all.filter((one) => matchesShortcut(event, `mod+${one}`, platform));
      if (layout === "希腊语") assert.ok(hits.includes(wanted), layout);
      else assert.deepEqual(hits, [wanted], `${layout}的 ${key}`);
      assert.equal(writeShortcut(readKeys(event, platform)), `mod+${wanted}`, layout);
    }
});

test("德沃夏克按着 ⇧ 和逗号，不是 ⇧⌘W", () => {
  const event = press("<", "KeyW", { metaKey: true, shiftKey: true });
  assert.ok(!matchesShortcut(event, "mod+shift+w", "mac"));
  assert.ok(matchesShortcut(event, "mod+shift+,", "mac"));
  // 美式键盘按着 ⇧ 时照旧
  const comma = press("<", "Comma", { metaKey: true, shiftKey: true });
  assert.equal(writeShortcut(readKeys(comma, "mac")), "mod+shift+,");
  const digit = press("!", "Digit1", { metaKey: true, shiftKey: true });
  assert.equal(writeShortcut(readKeys(digit, "mac")), "mod+shift+1");
});

test("? 自己就要按着 ⇧，只按 / 不算", () => {
  assert.ok(matchesShortcut(press("?", "Slash", { shiftKey: true }), "?", "mac"));
  assert.ok(!matchesShortcut(press("/", "Slash"), "?", "mac"));
  assert.ok(matchesShortcut(press("/", "Slash"), "/", "mac"));
});

test("Windows 上的 AltGr 是在打字，不是 Ctrl+Alt", () => {
  const altGraph = press("e", "KeyE", {
    ctrlKey: true,
    altKey: true,
    getModifierState: (key) => key === "AltGraph",
  });
  assert.ok(!matchesShortcut(altGraph, "mod+alt+e", "windows"));
});

test("录到的键存成固定的顺序，再显示、再匹配都对得上", () => {
  const typed = press("K", "KeyK", { metaKey: true, shiftKey: true });
  const keys = readKeys(typed, "mac");
  assert.equal(writeShortcut(keys), "mod+shift+k");
  assert.ok(matchesShortcut(typed, writeShortcut(keys), "mac"));
  assert.equal(readKeys(press("Shift", "ShiftLeft", { shiftKey: true }), "mac").key, "");
  assert.equal(readKeys(press("Process", "KeyK"), "mac").key, "");
  assert.equal(
    writeShortcut(readKeys(press("ArrowUp", "ArrowUp", { ctrlKey: true }), "windows")),
    "mod+up",
  );
  assert.equal(writeShortcut(readKeys(press("+", "NumpadAdd", { metaKey: true }), "mac")), "mod++");
});

test("查冲突：写法不同、按键相同的算同一个", () => {
  assert.ok(sameShortcut("shift+mod+k", "mod+shift+k", "mac"));
  assert.ok(sameShortcut("ctrl+k", "mod+k", "windows"));
  assert.ok(!sameShortcut("ctrl+k", "mod+k", "mac"));
  assert.ok(!sameShortcut({ mac: "enter", windows: "f2" }, { mac: "f2" }, "windows"));
  // 放大写成 mod++，录进来的是 mod+= 或 mod+shift+=
  assert.ok(sameShortcut("mod++", "mod+=", "mac"));
  assert.ok(sameShortcut("mod+shift+=", "mod++", "windows"));
  assert.ok(sameShortcut("mod+?", "mod+shift+/", "mac"));
  assert.ok(!sameShortcut("mod+?", "mod+/", "mac"));
  assert.ok(!sameShortcut("mod+=", "mod+shift+=", "mac"));
});

test("读屏用的写法", () => {
  assert.equal(ariaShortcut("mod+shift+k", "mac"), "Shift+Meta+K");
  assert.equal(ariaShortcut("mod++", "windows"), "Control+Plus");
  assert.equal(ariaShortcut(undefined, "mac"), undefined);
});

test("正在写字时，编辑用的键归输入框", () => {
  for (const own of [
    "mod+a",
    "mod+z",
    "mod+shift+z",
    "mod+c",
    "mod+backspace",
    "mod+left",
    "r",
    "enter",
  ]) {
    assert.ok(belongsTo("text", own, "mac"), `${own} 在 macOS 上`);
    assert.ok(belongsTo("text", own, "windows"), `${own} 在 Windows 上`);
  }
  assert.ok(belongsTo("text", "alt+left", "mac"));
  assert.ok(belongsTo("text", { mac: "mod+k", windows: "ctrl+delete" }, "windows"));
});

test("正在写字时，别的快捷键照样算", () => {
  // Alt+← 在 Windows 上是后退；⇧⌘A、⇧⌘C 输入框用不到
  for (const own of [
    "mod+b",
    "mod+k",
    "mod+shift+a",
    "mod+shift+c",
    "mod+enter",
    "mod++",
    "f2",
    "shift+f10",
  ])
    for (const platform of ["mac", "windows"] as const)
      assert.ok(!belongsTo("text", own, platform), `${own} 在 ${platform} 上`);
  assert.ok(!belongsTo("text", "alt+left", "windows"));
  assert.ok(!belongsTo("text", { mac: "mod+a" }, "windows"));
});

test("焦点在按钮、链接上时，回车和空格归它们", () => {
  for (const own of ["enter", "space", "shift+enter"])
    assert.ok(belongsTo("button", own, "mac"), own);
  assert.ok(belongsTo("button", { mac: "enter", windows: "f2" }, "mac"));
  for (const own of ["mod+enter", "r", "f2", "delete", "escape"])
    assert.ok(!belongsTo("button", own, "mac"), own);
});

test("选择框留下字母，滑块只留下挪动的键", () => {
  assert.ok(belongsTo("select", "r", "mac"));
  assert.ok(!belongsTo("select", "mod+z", "mac"));
  assert.ok(belongsTo("slider", "left", "mac"));
  assert.ok(belongsTo("slider", "shift+pageup", "windows"));
  assert.ok(!belongsTo("slider", "r", "mac"));
  assert.ok(!belongsTo("slider", "mod+left", "mac"));
});
