import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { root } from "../src/items.ts";

const script = resolve(import.meta.dirname, "../scripts/pack.ts");

// 打包命令自己会解开打好的包查：没有 "@/" 引用，没带上基础库。这里在检查时跑一遍
test("基础库和各套组件库都打得出来，打出的包合规", () => {
  const out = mkdtempSync(join(tmpdir(), "ui-pack-test-"));
  try {
    const { status, stderr } = spawnSync(process.execPath, [script, "--out", out], {
      cwd: root,
      encoding: "utf8",
    });
    assert.equal(status, 0, stderr);
    const names = readdirSync(out)
      .map((file) => file.replace(/-\d.*$/, ""))
      .sort();
    for (const name of ["ui-base-native", "ui-mobile-dense", "ui-mobile-soft"])
      assert.ok(names.includes(name), `没有打出 ${name}，只有 ${names.join("、")}`);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
