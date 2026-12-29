import assert from "node:assert/strict";
import { test } from "node:test";
import { downloadText, timeLeft } from "../apps/showcase-desktop/src/layouts/download.ts";
import { MB } from "../apps/showcase-desktop/src/layouts/file-size.ts";
import { emailProblem } from "../apps/showcase-desktop/src/layouts/sign-in-email.ts";

test("剩余时间不会写 0 秒，一分钟以上只说分钟", () => {
  assert.equal(timeLeft(11.2), "剩余 12 秒");
  assert.equal(timeLeft(0.01), "剩余 1 秒");
  assert.equal(timeLeft(59.5), "剩余 1 分钟");
  assert.equal(timeLeft(60), "剩余 1 分钟");
  assert.equal(timeLeft(61), "剩余 2 分钟");
});

test("下载的进度：不知道快慢、已经下完时不写剩余时间", () => {
  assert.equal(downloadText(46 * MB, 77 * MB, 2.6 * MB), "46 / 77 MB，剩余 12 秒");
  assert.equal(downloadText(46 * MB, 77 * MB), "46 / 77 MB");
  assert.equal(downloadText(77 * MB, 77 * MB, MB), "77 / 77 MB");
  assert.equal(downloadText(0, 8.2 * MB), "0.0 / 8.2 MB");
});

test("邮箱只看大概对不对", () => {
  assert.equal(emailProblem(" name@example.com "), undefined);
  for (const wrong of ["name", "name@", "@example.com", "na me@example.com", "a@b@c"])
    assert.ok(emailProblem(wrong), wrong);
});

test("服务器没说一共多大时，只写下了多少", () => {
  assert.equal(downloadText(46 * 1024 * 1024), "已下载 46 MB");
  assert.equal(downloadText(0, 0, 100), "已下载 0.0 MB");
});
