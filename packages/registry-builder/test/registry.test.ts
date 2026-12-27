import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { test } from "node:test";
import design from "@ui/tokens/tokens.json" with { type: "json" };
import {
  blurryLines,
  cancelledOutlines,
  comparedLetters,
  handlesWithoutDeps,
  hardcodedColors,
  importedParts,
  loosePortals,
  missingDemos,
  missingDependencies,
  motionMismatches,
  nodesInParagraphs,
  trappedWheels,
  unknownThemeNames,
  untypedButtons,
  viewportSizes,
} from "../src/checks.ts";
import { buildItems, loadRegistries, readTheme, root } from "../src/items.ts";

const registries = await loadRegistries();

/** 桌面端从头就照着写。别的端有旧的写法，或者没有窗口框，不查这几条 */
const DESKTOP_RULES = {
  "useImperativeHandle 都写了依赖": handlesWithoutDeps,
  "能放任意内容的参数不放在 <p> 里": nodesInParagraphs,
  "<button> 都写了 type": untypedButtons,
  "细线不用 1px 的色块和影子": blurryLines,
  弹层都挂进窗口框里: loosePortals,
  快捷键不自己比字母: comparedLetters,
  位置和大小相对窗口框: viewportSizes,
};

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
    assert.deepEqual(hardcodedColors(items, config), []);
  });

  test(`${name}：聚焦时画得出描边`, () => {
    assert.deepEqual(cancelledOutlines(items), []);
  });

  test(`${name}：滚轮停在一直露着的滚动区上，整页照样能滚`, () => {
    assert.deepEqual(trappedWheels(items), []);
  });

  if (name === "desktop")
    for (const [title, check] of Object.entries(DESKTOP_RULES))
      test(`${name}：${title}`, () => {
        assert.deepEqual(check(items), []);
      });

  test(`${name}：文件不以注释开头`, () => {
    // shadcn 安装时会去掉第一条语句前面的注释，说明要写在它后面
    const found = items
      .flatMap((item) => item.files)
      .filter(({ path, content }) => /\.tsx?$/.test(path) && /^\s*\/[/*]/.test(content));
    assert.deepEqual(
      found.map((file) => file.path),
      [],
    );
  });

  test(`${name}：对外的组件在展示应用里都有示例`, () => {
    // 每个端的展示应用在 apps/showcase-<端>/，示例和组件同名
    const dir = `apps/showcase-${name}/src/demos`;
    const path = resolve(root, dir);
    const demos = existsSync(path) ? readdirSync(path).map((file) => basename(file, ".tsx")) : [];
    const missing = missingDemos(config, demos);
    assert.deepEqual(missing, [], `${dir} 里缺这些组件的示例：${missing.join("、")}`);
  });

  test(`${name}：展示应用不引用组件的内部部件`, () => {
    const dir = resolve(root, `apps/showcase-${name}/src`);
    const files = readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file))
      .map((file) => [file, readFileSync(resolve(dir, file), "utf8")] as const);
    assert.notDeepEqual(files, []);
    assert.deepEqual(importedParts(new Map(files)), []);
  });

  // 网页端的动效写在 CSS 类名里，没有 motion.ts
  if (config.theme.platform === "native")
    test(`${name}：动效的时长和缓动与设计变量一致`, () => {
      const motion = items.find((item) => item.name === "motion")?.files[0]?.content;
      assert.ok(motion, "找不到 motion.ts");
      assert.deepEqual(motionMismatches(motion, design.tokens), []);
    });
}
