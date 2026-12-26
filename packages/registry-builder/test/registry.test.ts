import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { test } from "node:test";
import design from "@ui/tokens/tokens.json" with { type: "json" };
import {
  hardcodedColors,
  missingDemos,
  missingDependencies,
  motionMismatches,
  unknownThemeNames,
} from "../src/checks.ts";
import { buildItems, loadRegistries, readTheme, root } from "../src/items.ts";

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

  test(`${name}：对外的组件在展示应用里都有示例`, () => {
    // 每个端的展示应用在 apps/showcase-<端>/，示例和组件同名
    const dir = `apps/showcase-${name}/src/demos`;
    const path = resolve(root, dir);
    const demos = existsSync(path) ? readdirSync(path).map((file) => basename(file, ".tsx")) : [];
    const missing = missingDemos(config, demos);
    assert.deepEqual(missing, [], `${dir} 里缺这些组件的示例：${missing.join("、")}`);
  });

  const motion = resolve(registry.dir, "ui/motion.ts");
  test(`${name}：动效的时长和缓动与设计变量一致`, { skip: !existsSync(motion) }, () => {
    assert.deepEqual(motionMismatches(readFileSync(motion, "utf8"), design.tokens), []);
  });
}
