import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { type TestContext, test } from "node:test";
import { importedParts } from "../src/checks.ts";
import type { RegistryConfig } from "../src/config.ts";
import { groupMismatches, listSources } from "../src/sources.ts";

/** 临时建一个 ui/ 目录，测完删掉 */
function makeUi(t: TestContext, files: string[]) {
  const ui = mkdtempSync(join(tmpdir(), "ui-"));
  t.after(() => rmSync(ui, { recursive: true }));
  for (const file of files) {
    mkdirSync(dirname(join(ui, file)), { recursive: true });
    writeFileSync(join(ui, file), "");
  }
  return ui;
}

test("分类和 common 不带进引用和安装的路径，parts 带", (t) => {
  const sources = listSources(makeUi(t, ["basic/button.tsx", "common/lib.ts", "parts/wheel.tsx"]));
  assert.deepEqual([...sources].map(([key, { target }]) => [key, target]).sort(), [
    ["button", "button.tsx"],
    ["lib", "lib.ts"],
    ["parts/wheel", "parts/wheel.tsx"],
  ]);
});

test("没放进目录的、不同目录里重名的都报错", (t) => {
  const loose = makeUi(t, ["button.tsx"]);
  assert.throws(() => listSources(loose), /button\.tsx/);
  const repeated = makeUi(t, ["basic/button.tsx", "parts/button.tsx"]);
  assert.throws(() => listSources(repeated), /都有 button/);
});

test("登记的和目录里的对不上时说清楚是哪个", (t) => {
  const sources = listSources(
    makeUi(t, ["basic/button.tsx", "form/link.tsx", "common/lib.ts", "parts/wheel.tsx"]),
  );
  const config = {
    namespace: "@ui-test",
    peers: [],
    groups: {
      basic: { title: "基础", components: { button: { title: "按钮" }, link: { title: "链接" } } },
      form: { title: "表单", components: {} },
    },
    theme: { platform: "web", target: "", docs: "" },
  } as const satisfies RegistryConfig;
  assert.deepEqual(groupMismatches(sources.values(), config), [
    "ui/form/link 没有在 registry.ts 的 form 里登记",
    "registry.ts 的 basic 里登记了 link，ui/basic/ 里没有",
  ]);
});

test("页面引用内部部件时报出来", () => {
  const files = new Map([
    ["a.tsx", 'import { Button } from "@/components/ui/button";'],
    ["b.tsx", 'import { Wheel } from "@/components/ui/parts/wheel";'],
  ]);
  assert.deepEqual(importedParts(files), ["b.tsx: parts/wheel"]);
});
