import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hasModifier,
  isUsableKey,
  reservedFor,
  standsAlone,
} from "../packages/desktop/src/parts/hotkey-rules.ts";
import {
  breaksLine,
  pastesFiles,
  tallest,
} from "../apps/showcase-desktop/src/components/message-text.ts";
import { readKeys, writeShortcut } from "../packages/desktop/src/parts/shortcut-keys.ts";

test("系统占着的组合各平台不同", () => {
  assert.equal(reservedFor("mod+space", "mac"), "打开聚焦搜索");
  assert.equal(reservedFor("mod+space", "windows"), "切换中英文输入");
  assert.equal(reservedFor("alt+f4", "windows"), "关闭窗口");
  assert.equal(reservedFor("alt+f4", "mac"), undefined);
  assert.equal(reservedFor("mod+shift+k", "mac"), undefined);
});

test("F12 只在 Windows 的全局快捷键里不能用", () => {
  assert.equal(reservedFor("f12", "windows"), undefined);
  assert.equal(reservedFor("f12", "windows", true), "调试程序");
  assert.equal(reservedFor("f12", "mac", true), undefined);
});

test("名单的写法和录到的一样，不然对不上", () => {
  const press = {
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
  };
  const written = (event: Parameters<typeof readKeys>[0], platform: "mac" | "windows") =>
    writeShortcut(readKeys(event, platform));
  const esc = { key: "Escape", code: "Escape" };
  assert.ok(reservedFor(written({ ...press, ...esc, metaKey: true, altKey: true }, "mac"), "mac"));
  const manager = written({ ...press, ...esc, ctrlKey: true, shiftKey: true }, "windows");
  assert.equal(reservedFor(manager, "windows"), "打开任务管理器");
  const shot = written(
    { ...press, key: "#", code: "Digit3", metaKey: true, shiftKey: true },
    "mac",
  );
  assert.equal(reservedFor(shot, "mac"), "截屏");
  const lock = { ...press, key: "q", code: "KeyQ", metaKey: true, ctrlKey: true };
  assert.equal(reservedFor(written(lock, "mac"), "mac"), "锁定屏幕");
});

test("哪些键能用作快捷键", () => {
  for (const key of ["k", "1", "/", "space", "f1", "f12", "pagedown"]) assert.ok(isUsableKey(key));
  for (const key of ["", "f13", "audiovolumeup", "printscreen", "contextmenu", "数"])
    assert.ok(!isUsableKey(key), key);
});

test("只带 ⇧ 不算带了修饰键，F1 到 F12 能单独用", () => {
  assert.ok(!hasModifier({ mod: false, ctrl: false, alt: false }));
  assert.ok(hasModifier({ mod: false, ctrl: false, alt: true }));
  assert.ok(standsAlone("f5", false));
  assert.ok(!standsAlone("k", false));
  assert.ok(standsAlone("k", true));
});

test("粘贴：表格里复制的收文字，图片和文件收文件", () => {
  const files = 1;
  assert.ok(pastesFiles({ files, types: ["Files"], text: "" }));
  assert.ok(pastesFiles({ files, types: ["text/plain", "Files"], text: "照片.jpg" }));
  assert.ok(pastesFiles({ files, types: ["text/html", "Files"], text: "" }));
  assert.ok(!pastesFiles({ files, types: ["text/plain", "text/html", "Files"], text: "一\t二" }));
  assert.ok(!pastesFiles({ files: 0, types: ["text/plain"], text: "字" }));
});

test("Shift、Option 加回车是换行", () => {
  assert.ok(breaksLine({ shiftKey: true, altKey: false }));
  assert.ok(breaksLine({ shiftKey: false, altKey: true }));
  assert.ok(!breaksLine({ shiftKey: false, altKey: false }));
});

test("输入栏最高到窗口的三分之一，窗口很矮时也放得下两行", () => {
  assert.equal(tallest(688), 229);
  assert.equal(tallest(480), 160);
  assert.equal(tallest(200), 120);
  assert.equal(tallest(0), 120);
});
