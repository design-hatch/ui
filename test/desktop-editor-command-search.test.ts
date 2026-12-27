import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesCommand, searchCommands } from "../registry/desktop/ui/parts/command-search.ts";

const notes = { label: "会议记录", detail: "项目资料", keywords: "huiyijilu hyjl" };
const plan = { label: "项目计划 Plan", keywords: "xiangmujihua xmjh" };

test("名称、说明里有就算，大小写和全角不计较", () => {
  assert.ok(matchesCommand(notes, "记录"));
  assert.ok(matchesCommand(notes, "资料"));
  assert.ok(matchesCommand(plan, "plan"));
  assert.ok(matchesCommand(plan, "ＰＬＡＮ"));
  assert.ok(!matchesCommand(plan, "会议"));
});

test("几个词都要对上，可以在不同的地方", () => {
  assert.ok(matchesCommand(notes, "资料 会议"));
  assert.ok(matchesCommand(notes, "hyjl 资料"));
  assert.ok(!matchesCommand(notes, "会议 设置"));
});

test("拼音从头对", () => {
  assert.ok(matchesCommand(notes, "huiyi"));
  assert.ok(matchesCommand(notes, "hy"));
  assert.ok(!matchesCommand(notes, "jilu"));
});

test("没写字、只有空格时都留着；一项都没有的组不要", () => {
  const groups = [
    { label: "文件", items: [notes, plan] },
    { label: "设置", items: [] },
    { label: "命令", items: [plan] },
  ];
  assert.deepEqual(
    searchCommands(groups, "  ").map(({ label }) => label),
    ["文件", "命令"],
  );
  assert.deepEqual(searchCommands(groups, "会议"), [{ label: "文件", items: [notes] }]);
  assert.deepEqual(searchCommands(groups, "没有的"), []);
});
