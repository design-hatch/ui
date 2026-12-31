import assert from "node:assert/strict";
import { test } from "node:test";
import { sceneDirection } from "../packages/base-native/src/page/internal/scene-direction.ts";

const values = ["首页", "发现", "我的"];

test("换到右边是 1，换到左边是 -1，隔几项都一样", () => {
  assert.equal(sceneDirection(values, "首页", "发现"), 1);
  assert.equal(sceneDirection(values, "首页", "我的"), 1);
  assert.equal(sceneDirection(values, "我的", "首页"), -1);
});

test("没变、有一页不在里面，都不移动", () => {
  assert.equal(sceneDirection(values, "发现", "发现"), 0);
  assert.equal(sceneDirection(values, "消息", "首页"), 0);
  assert.equal(sceneDirection(values, "首页", "消息"), 0);
});
