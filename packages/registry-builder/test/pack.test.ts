import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { suite, test } from "node:test";
import { promisify } from "node:util";
import { BASES } from "../src/boundaries.ts";
import { root } from "../src/items.ts";
import { loadLibraries } from "../src/libraries.ts";

const run = promisify(execFile);
const script = resolve(import.meta.dirname, "../scripts/pack.ts");
const names = [
  ...BASES.map(({ dir }) => dir.replace("packages/", "")),
  ...(await loadLibraries()).map(({ name }) => name),
];

// 打包命令自己会解开打好的包查：没有 "@/" 引用，没带上基础库。这里在检查时跑一遍。
// 各打各的，同时打三个
suite("基础库和组件库都打得出来，打出的包合规", { concurrency: 3 }, () => {
  for (const name of names)
    test(name, async () => {
      const out = mkdtempSync(join(tmpdir(), "ui-pack-test-"));
      try {
        // 没打成时退出码不是 0，原因在错误信息里
        await run(process.execPath, [script, name, "--out", out], { cwd: root });
        const files = readdirSync(out);
        assert.ok(
          files.length === 1 && files[0]?.startsWith(`ui-${name}-`),
          `没有打出 ${name}，只有 ${files.join("、")}`,
        );
      } finally {
        rmSync(out, { recursive: true, force: true });
      }
    });
});
