import assert from "node:assert/strict";
import { test } from "node:test";
import {
  pastEnd,
  pastHalf,
  startsAtEdge,
  sweptSideways,
  swipeOffset,
  swipeRelease,
  swipeStart,
} from "../packages/base-native/src/swipe-release.ts";

test("从屏幕左右边缘 30 以内开始的留给系统返回", () => {
  assert.equal(startsAtEdge(29, 390), true);
  assert.equal(startsAtEdge(30, 390), false);
  assert.equal(startsAtEdge(360, 390), false);
  assert.equal(startsAtEdge(361, 390), true);
});

test("慢慢松手看过没过一半，甩得够快只看方向", () => {
  const at = (velocity: number, half: boolean, full = false) =>
    swipeRelease({ velocity, half, full });
  assert.equal(at(0, true), "open");
  assert.equal(at(0, false), "closed");
  assert.equal(at(-501, false), "open");
  assert.equal(at(501, true), "closed");
  assert.equal(at(500, true), "open");
});

test("滑到底松手停在确认删除，往回甩仍然收回", () => {
  assert.equal(swipeRelease({ velocity: 0, half: true, full: true }), "confirm");
  assert.equal(swipeRelease({ velocity: 900, half: true, full: true }), "closed");
});

test("滑到底：过这一行的六成，并且按钮全露出来以后又滑了 40", () => {
  assert.equal(pastHalf(-73, 144), true);
  assert.equal(pastHalf(-72, 144), false);
  assert.equal(pastEnd(-235, 144, 390), true);
  assert.equal(pastEnd(-234, 144, 390), false);
  assert.equal(pastEnd(-256, 216, 390), false);
  assert.equal(pastEnd(-257, 216, 390), true);
});

test("不往右超出原位；没有删除时滑过全部按钮越拉越紧", () => {
  assert.equal(swipeOffset(30, 144, true), 0);
  assert.equal(swipeOffset(-244, 144, true), -244);
  assert.equal(swipeOffset(-244, 144, false), -164);
});

test("认出横滑之前走的一段最多扣掉 20", () => {
  assert.equal(swipeStart(0, -12), 12);
  assert.equal(swipeStart(0, -60), 20);
  assert.equal(swipeStart(-144, 60), -164);
});

test("横着走过 10 不算点击；斜着更偏竖的留给滚动", () => {
  assert.equal(sweptSideways(-10, 0), false);
  assert.equal(sweptSideways(-11, 0), true);
  assert.equal(sweptSideways(11, 10), true);
  assert.equal(sweptSideways(-20, 20), false);
  assert.equal(sweptSideways(-20, 30), false);
});
