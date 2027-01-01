import assert from "node:assert/strict";
import { test } from "node:test";
import {
  findTyped,
  initials,
  isTyping,
  NOTHING_TYPED,
  typeLetter,
} from "../packages/desktop/src/parts/typeahead.ts";

const NAMES = ["项目资料", "会议记录", "第一次会议.md", "活动照片", "合影.png", "归档", "Home.md"];

test("汉字换成拼音首字母，别的照旧", () => {
  assert.equal(initials("会议记录 2.md"), "hyjl 2.md");
  assert.equal(initials("README"), "readme");
  assert.equal(initials(""), "");
});

test("每个声母挑几个常用字，换一个系统、换一个浏览器也要对", () => {
  const samples = {
    a: "阿安爱",
    b: "不部报",
    c: "从次草",
    d: "的到第",
    e: "二而儿",
    f: "发分复",
    g: "个国工",
    h: "和会合",
    j: "就机记",
    k: "可开看",
    l: "了来录",
    m: "们没目",
    n: "你年内",
    o: "哦欧偶",
    p: "平品片",
    q: "去前期",
    r: "人日如",
    s: "是上设",
    t: "他图天",
    w: "我文为",
    x: "下项新",
    y: "一有用",
    z: "在中资",
  };
  for (const [letter, chars] of Object.entries(samples))
    assert.equal(initials(chars), letter.repeat(3), chars);
});

test("停 0.6 秒算重新开始打", () => {
  const first = typeLetter(NOTHING_TYPED, "H", 1000);
  assert.equal(first.text, "h");
  assert.equal(isTyping(first, 1500), true);
  assert.equal(typeLetter(first, "y", 1500).text, "hy");
  assert.equal(typeLetter(first, "y", 1600).text, "y");
  assert.equal(isTyping(NOTHING_TYPED, 100), false);
});

test("从现在这一项往后找，绕一圈回来，中文按首字母、英文按原文", () => {
  assert.equal(findTyped(NAMES, "h", 0), 1);
  assert.equal(findTyped(NAMES, "hd", 1), 3);
  assert.equal(findTyped(NAMES, "ho", 1), 6);
  assert.equal(findTyped(NAMES, "会议", 0), 1);
  assert.equal(findTyped(NAMES, "h", 6), 1);
  assert.equal(findTyped(NAMES, "zz", 0), -1);
  assert.equal(findTyped([], "h", 0), -1);
});

test("接着打的时候，这一项还对得上就不动", () => {
  assert.equal(findTyped(NAMES, "hyj", 1), 1);
});

test("一直按同一个字母，在这个字母开头的几项里轮流", () => {
  assert.equal(findTyped(NAMES, "hh", 3), 4);
  assert.equal(findTyped(NAMES, "hhh", 4), 6);
  // 真的有两个一样的字母开头，先去那一项
  assert.equal(findTyped([...NAMES, "会话"], "hh", 1), 7);
});

test("不能停的一项名称传空的，不会找到它", () => {
  assert.equal(findTyped(["", "会议记录"], "h", 1), 1);
  assert.equal(findTyped(["", ""], " ", 0), -1);
});
