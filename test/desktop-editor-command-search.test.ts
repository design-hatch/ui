import assert from "node:assert/strict";
import { test } from "node:test";
import {
  matchesCommand,
  searchCommands,
  sinkDisabled,
} from "../packages/desktop/src/parts/command-search.ts";

const notes = { label: "会议记录", description: "项目资料", keywords: "huiyijilu hyjl" };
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

test("做不了的排到最后，其余不动", () => {
  const off = (label: string) => ({ label, disabled: true });
  const on = (label: string) => ({ label });
  const names = (groups: { label: string; items: { label: string }[] }[]) =>
    groups.map(({ label, items }) => `${label}：${items.map((item) => item.label).join("")}`);
  assert.deepEqual(
    names(sinkDisabled([{ label: "命令", items: [off("甲"), on("乙"), off("丙"), on("丁")] }])),
    ["命令：乙丁甲丙"],
  );
  // 整组都做不了的，后面还有能做的，也让一让
  assert.deepEqual(
    names(
      sinkDisabled([
        { label: "一", items: [off("甲")] },
        { label: "二", items: [on("乙")] },
        { label: "三", items: [on("丙")] },
      ]),
    ),
    ["二：乙", "三：丙", "一：甲"],
  );
});
