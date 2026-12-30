import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import design from "../../../design/foundations/tokens.json" with { type: "json" };
import {
  blurryLines,
  cancelledOutlines,
  comparedLetters,
  demoMismatches,
  type DirectionRule,
  foreignPrefixes,
  handlesWithoutDeps,
  hardcodedColors,
  importedParts,
  loosePortals,
  missingDependencies,
  motionMismatches,
  nodesInParagraphs,
  trappedWheels,
  unknownThemeNames,
  untypedButtons,
  viewportSizes,
  wrongDirections,
} from "../src/checks.ts";
import { buildItems, loadRegistries, readTheme, root } from "../src/items.ts";
import { buildLibraryItems, libraryExports, loadLibraries } from "../src/libraries.ts";

const registries = await loadRegistries();
const libraries = await loadLibraries();

/** 要查的每一套组件：装源码的端和打成包的组件库查同样的几条 */
const targets = [
  ...registries.map((registry) => ({
    name: registry.name,
    platform: registry.name,
    catalog: registry.config,
    items: buildItems(registry),
    namespace: registry.config.namespace as string,
    prefix: "ui",
    theme: registry.config.theme.platform,
    demos: "demos",
  })),
  ...libraries.map((library) => ({
    name: library.name,
    platform: library.platform,
    catalog: library.catalog,
    items: buildLibraryItems(library),
    namespace: library.manifest.name,
    prefix: library.style,
    // 一个端有几套组件库，示例按风格名分开放
    demos: `demos/${library.style}`,
    // 打成包的只有移动端。刚建好的库还没有主题
    theme: existsSync(resolve(library.dir, "src/theme.css"))
      ? (`native-${library.style}` as const)
      : undefined,
  })),
];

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

/**
 * 展示应用里谁能引用谁，写法见 DirectionRule。移动端和桌面端分了这几层，见各自的 docs/<端>/showcase.md；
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
  desktop: [
    {
      from: "layouts/",
      except: ["layouts/screens/", "layouts/catalog.ts"],
      only: ["layouts/"],
      not: ["layouts/screens/", "@tanstack/react-router"],
    },
    { from: "layouts/screens/", not: ["demos/"] },
    { from: "samples/", not: ["layouts/screens/", "stage/", "demos/", "@tanstack/react-router"] },
    { from: "stage/", not: ["layouts/screens/", "demos/"] },
    { from: "demos/", not: ["layouts/", "stage/", "@tanstack/react-router"] },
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

test("找得到各端的清单配置和组件库", () => {
  assert.notDeepEqual(registries, []);
  assert.notDeepEqual(libraries, []);
});

for (const library of libraries)
  test(`${library.name}：package.json 的 exports 和 catalog.ts、common/ 一致`, () => {
    const { exports, publishExports } = libraryExports(library);
    const hint = "运行 pnpm gen:exports 更新";
    assert.deepEqual(library.manifest.exports, exports, hint);
    assert.deepEqual(library.manifest.publishConfig.exports, publishExports, hint);
  });

/** 一个目录下能写类名、变量名的文件，键是相对仓库根目录的路径。装的包和编出来的原生工程不算 */
function textFiles(dir: string) {
  const files = readdirSync(resolve(root, dir), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(tsx?|css|json)$/.test(file))
    .filter((file) => !/(^|\/)(node_modules|\.expo|dist|ios|android)\//.test(file))
    .map((file) => `${dir}/${file}`);
  assert.notDeepEqual(files, []);
  return new Map(files.map((file) => [file, readFileSync(resolve(root, file), "utf8")]));
}

// 移动端每套组件库只能用自己的前缀；展示应用里各套都能用，网页端的 ui- 不能出现
const styles = libraries.map((library) => library.style);
for (const { name, style } of libraries)
  test(`${name}：类名和变量名只用 ${style}- 前缀`, () => {
    const foreign = ["ui", ...styles.filter((other) => other !== style)];
    assert.deepEqual(foreignPrefixes(textFiles(`packages/${name}`), foreign), []);
  });

for (const platform of new Set(libraries.map((library) => library.platform)))
  test(`showcase-${platform}：类名和变量名不用 ui- 前缀`, () => {
    assert.deepEqual(foreignPrefixes(textFiles(`apps/showcase-${platform}`), ["ui"]), []);
  });

for (const { name, platform, catalog, items, namespace, prefix, theme, demos: folder } of targets) {
  const css = theme ? readTheme(theme).content : "";
  // 还没有组件的库：没有示例要对，也还没有 motion.ts
  const isEmpty = items.length === 0;

  test(`${name}：依赖的部件都在同一份清单里`, () => {
    assert.deepEqual(missingDependencies(items, namespace), []);
  });

  test(`${name}：组件用到的颜色、圆角、字号、影子都在主题里`, () => {
    assert.deepEqual(unknownThemeNames(items, css, prefix), []);
  });

  test(`${name}：不写死颜色`, () => {
    assert.deepEqual(hardcodedColors(items, catalog), []);
  });

  test(`${name}：描边画得出来`, () => {
    assert.deepEqual(cancelledOutlines(items), []);
  });

  test(`${name}：滚轮停在一直露着的滚动区上，整页照样能滚`, () => {
    assert.deepEqual(trappedWheels(items), []);
  });

  if (platform === "desktop")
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

  test(`${name}：展示应用的示例和对外的组件一一对应，分类也一样`, { skip: isEmpty }, () => {
    const dir = resolve(root, `apps/showcase-${platform}/src/${folder}`);
    const files = existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: "utf8" }) : [];
    const demos = files.filter((file) => file.endsWith(".tsx"));
    assert.deepEqual(demoMismatches(catalog, demos), []);
  });

  test(`${name}：展示应用不引用组件的内部部件`, () => {
    assert.deepEqual(importedParts(showcaseSources(platform)), []);
  });

  const directions = DIRECTIONS[platform];
  if (directions)
    test(`${name}：展示应用里页面、示例数据和示例应用按规定的方向引用`, () => {
      assert.deepEqual(wrongDirections(showcaseSources(platform), directions), []);
    });

  // 网页端的动效写在 CSS 类名里，没有 motion.ts
  if (theme !== "web")
    test(`${name}：动效的时长和缓动与设计变量一致`, { skip: isEmpty }, () => {
      const motion = items.find((item) => item.name === "motion")?.files[0]?.content;
      assert.ok(motion, "找不到 motion.ts");
      assert.deepEqual(motionMismatches(motion, design.tokens), []);
    });
}
