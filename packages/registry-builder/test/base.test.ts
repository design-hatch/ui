import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test, type TestContext } from "node:test";
import { baseExports, listBase } from "../src/base.ts";
import { BASES } from "../src/boundaries.ts";
import { root } from "../src/items.ts";

/** 临时目录里摆一个基础库，files 是 src/ 里的文件 */
function makeBase(t: TestContext, files: readonly string[]) {
  const dir = mkdtempSync(join(tmpdir(), "ui-base-test-"));
  t.after(() => rmSync(dir, { recursive: true }));
  for (const file of files) {
    mkdirSync(dirname(join(dir, "src", file)), { recursive: true });
    writeFileSync(join(dir, "src", file), "");
  }
  return dir;
}

test("基础库对外的是分类目录里直接放的文件，路径不带分类，internal/ 不对外", (t) => {
  const dir = makeBase(t, [
    "overlay/toast.tsx",
    "overlay/overlay.tsx",
    "overlay/internal/overlay-queue.ts",
    "motion/motion.ts",
    "internal/range.ts",
  ]);
  assert.deepEqual(baseExports(dir), {
    "./motion": "./src/motion/motion.ts",
    "./overlay": "./src/overlay/overlay.tsx",
    "./toast": "./src/overlay/toast.tsx",
    "./package.json": "./package.json",
  });
});

test("入口也可以都直接放在 src/ 下，不分目录", (t) => {
  const dir = makeBase(t, ["overlay.tsx", "motion.ts", "internal/overlay-queue.ts"]);
  assert.deepEqual(baseExports(dir), {
    "./motion": "./src/motion.ts",
    "./overlay": "./src/overlay.tsx",
    "./package.json": "./package.json",
  });
});

test("基础库里两种放法混着用的、多了一层的、重名的文件都报错", (t) => {
  const found = (files: readonly string[]) => () => listBase(join(makeBase(t, files), "src"));
  assert.throws(
    found(["motion.ts", "overlay/overlay.tsx"]),
    /src\/motion\.ts 直接放在 src\/ 下，src\/overlay 是分类目录/,
  );
  assert.throws(found(["overlay/sheet/drag.ts"]), /src\/overlay\/sheet\/ 多了一层/);
  assert.throws(found(["overlay/internal/queue/toast.ts"]), /多了一层/);
  assert.throws(found(["internal/internal/range.ts"]), /多了一层/);
  assert.throws(
    found(["overlay/queue.ts", "list/internal/queue.ts"]),
    /src\/list\/internal\/queue\.ts 和 src\/overlay\/queue\.ts 重名/,
  );
  assert.throws(found(["queue.ts", "internal/queue.ts"]), /重名/);
});

// 仓库现在的代码

for (const base of BASES)
  test(`${base.name} package.json 的 exports 和 src/ 的目录一致`, () => {
    const dir = resolve(root, base.dir);
    const manifest = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"));
    assert.deepEqual(manifest.exports, baseExports(dir), "运行 pnpm gen:exports 更新");
  });
