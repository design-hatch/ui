import assert from "node:assert/strict";
import { test } from "node:test";
import { type Notice, noticeSections } from "../apps/showcase-desktop/src/layouts/notices.ts";
import {
  fullText,
  minutesBetween,
  recentText,
  whenText,
} from "../apps/showcase-desktop/src/layouts/when-text.ts";

const NOW = "2026-12-23 14:30";

test("时间：今天写几点，昨天写昨天，再早写日期，往年带年份", () => {
  assert.equal(whenText("2026-12-23 09:05", NOW), "09:05");
  assert.equal(whenText("2026-12-22 23:59", NOW), "昨天");
  assert.equal(whenText("2026-12-21 00:00", NOW), "12-21");
  assert.equal(whenText("2025-12-23 14:30", NOW), "2025-12-23");
  // 跨年的昨天
  assert.equal(whenText("2026-12-31 10:00", "2027-01-01 09:00"), "昨天");
});

test("会话里一分钟内写刚刚，0 点前后不算今天的不写", () => {
  assert.equal(recentText("2026-12-23 14:29", NOW), "刚刚");
  assert.equal(recentText("2026-12-23 14:28", NOW), "14:28");
  assert.equal(recentText("2026-12-22 23:59", "2026-12-23 00:00"), "昨天");
});

test("完整写法带上几点", () => {
  assert.equal(fullText("2026-12-23 14:28", NOW), "今天 14:28");
  assert.equal(fullText("2026-12-22 09:12", NOW), "昨天 09:12");
  assert.equal(fullText("2026-12-05 10:05", NOW), "12 月 5 日 10:05");
  assert.equal(fullText("2025-12-23 14:28", NOW), "2025 年 12 月 23 日 14:28");
  assert.equal(minutesBetween("2026-12-22 23:50", "2026-12-23 00:10"), 20);
});

const notice = (id: string, who: string, at: string, about: string, unread = false): Notice => ({
  id,
  who,
  did: "评论了会议记录",
  detail: `${who}写的`,
  at,
  unread,
  about,
});

test("通知分今天和更早，新的在前，空的组不列", () => {
  const sections = noticeSections(
    [
      notice("1", "李四", "2026-12-22 10:00", "a"),
      notice("2", "王五", "2026-12-23 09:00", "b"),
      notice("3", "赵六", "2026-12-23 11:00", "c"),
    ],
    NOW,
  );
  assert.deepEqual(
    sections.map(({ label, rows }) => [label, rows.map(({ key }) => key)]),
    [
      ["今天", ["c", "b"]],
      ["更早", ["a"]],
    ],
  );
  assert.deepEqual(noticeSections([], NOW), []);
});

test("同一件事合成一条，写有谁和几条，有一条没看就算没看", () => {
  const titleOf = (...names: string[]) =>
    noticeSections(
      names.map((who, index) =>
        notice(`${index}`, who, `2026-12-23 10:0${9 - index}`, "a", !index),
      ),
      NOW,
    )[0]?.rows[0];
  assert.equal(titleOf("李四")?.title, "李四评论了会议记录");
  assert.equal(titleOf("李四", "李四")?.title, "李四评论了会议记录");
  assert.equal(titleOf("李四", "王五")?.title, "李四和王五评论了会议记录");
  assert.equal(titleOf("李四", "王五", "赵六", "李四")?.title, "李四等 3 人评论了会议记录");
  assert.equal(titleOf("李四", "王五")?.detail, "2 条 · 李四写的");
  assert.equal(titleOf("李四", "王五")?.unread, true);
});
