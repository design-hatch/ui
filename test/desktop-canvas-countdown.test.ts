import assert from "node:assert/strict";
import { test } from "node:test";
import {
  clockText,
  isRunning,
  leftAt,
  pause,
  start,
} from "../apps/showcase-desktop/src/layouts/countdown.ts";

test("暂停再开始，剩下的时间接着走", () => {
  const running = start({ left: 60_000 }, 1000);
  assert.equal(isRunning(running), true);
  assert.equal(leftAt(running, 11_000), 50_000);
  const paused = pause(running, 11_000);
  assert.equal(leftAt(paused, 999_000), 50_000);
  assert.equal(leftAt(start(paused, 999_000), 1_000_000), 49_000);
});

test("过了结束的时刻停在 0", () => {
  assert.equal(leftAt({ endsAt: 100 }, 5000), 0);
  assert.deepEqual(pause({ endsAt: 100 }, 5000), { left: 0 });
});

test("写成分和秒，走完才是 00:00", () => {
  assert.equal(clockText(24 * 60_000 + 18_000), "24:18");
  assert.equal(clockText(1), "00:01");
  assert.equal(clockText(0), "00:00");
  assert.equal(clockText(3_900_000), "1:05:00");
});
