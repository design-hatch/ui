import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import design from "@ui/tokens/tokens.json" with { type: "json" };
import {
  demoMismatches,
  type DirectionRule,
  hardcodedColors,
  importedParts,
  missingDependencies,
  motionMismatches,
  unknownThemeNames,
  wrongDirections,
} from "../src/checks.ts";
import { buildItems, loadRegistries, readTheme, root } from "../src/items.ts";

const registries = await loadRegistries();

/**
 * 展示应用里谁能引用谁，写法见 DirectionRule。只有移动端分了这几层，见 docs/mobile/showcase.md；
 * 别的端要查时在这里加
 */
const DIRECTIONS: Record<string, readonly DirectionRule[]> = {
  mobile: [
    // 页面只引用组件和同目录的文件；sample-icons、sample-map 代替的是图标库和地图控件，也可以
    {
      from: "layouts/",
      except: ["layouts/screens/", "layouts/catalog.ts"],
      only: ["layouts/", "sample-icons", "sample-map"],
      not: ["layouts/screens/", "expo-router"],
    },
    // 登记文件要换一屏时可以用路由，管理后台也是这样
    { from: "layouts/screens/", not: ["sample-app/", "app/", "demos/"] },
    { from: "samples/", not: ["sample-app/", "layouts/screens/", "app/", "demos/", "expo-router"] },
    { from: "sample-app/", not: ["layouts/screens/", "app/", "demos/"] },
    { from: "demos/", not: ["layouts/", "sample-app/", "app/", "expo-router"] },
  ],
};

/** 展示应用的源码，键是相对 src/ 的路径 */
function showcaseSources(name: string) {
  const dir = resolve(root, `apps/showcase-${name}/src`);
  const files = readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => [file, readFileSync(resolve(dir, file), "utf8")] as const);
  assert.notDeepEqual(files, []);
  return new Map(files);
}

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

  test(`${name}：展示应用的示例和对外的组件一一对应，分类也一样`, () => {
    const dir = resolve(root, `apps/showcase-${name}/src/demos`);
    const files = existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: "utf8" }) : [];
    const demos = files.filter((file) => file.endsWith(".tsx"));
    assert.deepEqual(demoMismatches(config, demos), []);
  });

  test(`${name}：展示应用不引用组件的内部部件`, () => {
    assert.deepEqual(importedParts(showcaseSources(name)), []);
  });

  const directions = DIRECTIONS[name];
  if (directions)
    test(`${name}：展示应用里页面、示例数据和示例应用按规定的方向引用`, () => {
      assert.deepEqual(wrongDirections(showcaseSources(name), directions), []);
    });

  // 网页端的动效写在 CSS 类名里，没有 motion.ts
  if (config.theme.platform === "native")
    test(`${name}：动效的时长和缓动与设计变量一致`, () => {
      const motion = items.find((item) => item.name === "motion")?.files[0]?.content;
      assert.ok(motion, "找不到 motion.ts");
      assert.deepEqual(motionMismatches(motion, design.tokens), []);
    });
}
