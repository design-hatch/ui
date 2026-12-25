import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildItems } from "./build-registry.mjs";

const items = buildItems();
const css = readFileSync(new URL("../packages/tokens/dist/native.css", import.meta.url), "utf8");

test("依赖的部件都在同一份清单里", () => {
  const names = new Set(items.map((item) => `@ui-mobile/${item.name}`));
  for (const item of items)
    for (const dep of item.registryDependencies ?? [])
      assert.ok(names.has(dep), `${item.name} → ${dep}`);
});

test("组件用到的颜色、圆角、字号、影子都在主题里", () => {
  for (const item of items.filter((i) => i.type === "registry:ui")) {
    const { content } = item.files[0];
    for (const [, kind, name] of content.matchAll(
      /\b(bg|text|border|rounded|shadow)-ui-([a-z0-9-]+)/g,
    )) {
      const candidates = { rounded: ["radius"], shadow: ["shadow"], text: ["text", "color"] }[
        kind
      ] ?? ["color"];
      assert.ok(
        candidates.some((c) => css.includes(`--${c}-ui-${name}:`)),
        `${item.name}: ${kind}-ui-${name}`,
      );
    }
    for (const [, token] of content.matchAll(/useColor\("([a-z-]+)"\)/g))
      assert.ok(css.includes(`--color-ui-${token}:`), `${item.name}: ${token}`);
  }
});

test("不写死颜色", () => {
  for (const item of items.filter((i) => i.type === "registry:ui"))
    assert.doesNotMatch(item.files[0].content, /#[0-9a-fA-F]{3,8}\b|rgba?\(/, item.name);
});
