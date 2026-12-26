import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ANY_LOG,
  type LogEntry,
  type LogFilter,
  matchesLog,
  sourceOf,
} from "../apps/showcase-admin/src/layouts/logs.ts";

const LOGS: readonly LogEntry[] = [
  {
    id: "LOG-3",
    time: "2026-12-23 23:59:59",
    by: "张三",
    action: "修改",
    target: "季度经营报表",
    source: { address: "192.0.2.10", via: "网页" },
  },
  { id: "LOG-2", time: "2026-12-17 00:00:00", by: "系统", action: "停用", target: "吴九" },
  { id: "LOG-1", time: "2026-12-16 23:59:59", by: "张三", action: "登录" },
];
const NOTHING: LogFilter = { keyword: "", by: ANY_LOG, action: ANY_LOG, days: null };
const find = (patch: Partial<LogFilter>) =>
  LOGS.filter((entry) => matchesLog(entry, { ...NOTHING, ...patch })).map(({ id }) => id);

test("日期两头的当天都算，精确到秒也不会漏", () => {
  assert.deepEqual(find({ days: { from: "2026-12-17", to: "2026-12-23" } }), ["LOG-3", "LOG-2"]);
  assert.deepEqual(find({ days: { from: "2026-12-16", to: "2026-12-16" } }), ["LOG-1"]);
  assert.deepEqual(find({}), ["LOG-3", "LOG-2", "LOG-1"]);
});

test("能搜对象和编号，不分大小写，没有对象的不会出错", () => {
  assert.deepEqual(find({ keyword: " 经营 " }), ["LOG-3"]);
  assert.deepEqual(find({ keyword: "log-1" }), ["LOG-1"]);
  assert.deepEqual(find({ keyword: "张三" }), []);
});

test("几个条件同时算", () => {
  assert.deepEqual(find({ by: "张三" }), ["LOG-3", "LOG-1"]);
  assert.deepEqual(find({ by: "张三", action: "登录" }), ["LOG-1"]);
});

test("来源写地址和用的什么，自动执行的单独写", () => {
  assert.deepEqual(LOGS.slice(0, 2).map(sourceOf), ["192.0.2.10 · 网页", "自动执行"]);
});
