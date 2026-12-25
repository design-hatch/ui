import assert from "node:assert/strict";
import { test } from "node:test";
import { hardcodedColors, missingDependencies, unknownThemeNames } from "../src/checks.ts";
import { buildItems, loadRegistries, readTheme } from "../src/items.ts";

const registries = await loadRegistries();

test("找得到各端的清单配置", () => {
  assert.notDeepEqual(registries, []);
});

for (const registry of registries) {
  const { name, config } = registry;
  const items = buildItems(registry);
  const css = readTheme(config.theme.platform).content;

  test(`${name}：依赖的部件都在同一份清单里`, () => {
    assert.deepEqual(missingDependencies(items, config.namespace), []);
  });

  test(`${name}：组件用到的颜色、圆角、字号、影子都在主题里`, () => {
    assert.deepEqual(unknownThemeNames(items, css), []);
  });

  test(`${name}：不写死颜色`, () => {
    assert.deepEqual(hardcodedColors(items), []);
  });
}
