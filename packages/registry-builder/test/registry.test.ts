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
    app: `showcase-${registry.name}`,
    catalog: registry.config,
    items: buildItems(registry),
    namespace: registry.config.namespace as string,
    prefix: "ui",
    theme: registry.config.theme.platform,
  })),
  ...libraries.map((library) => ({
    name: library.name,
    platform: library.platform,
    // 一套组件库一个展示应用
    app: `showcase-${library.name}`,
    catalog: library.catalog,
    items: buildLibraryItems(library),
    namespace: library.manifest.name,
    prefix: library.style,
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
    // 用组件库拼的成品：只引用组件库和同目录的文件，换个项目能原样拿走
    {
      from: "components/",
      only: ["components/", "sample-icons"],
      not: ["expo-router"],
    },
    // 页面只引用组件、拼好的成品和同目录的文件；sample-icons、sample-map 代替的是图标库和地图控件，也可以
    {
      from: "layouts/",
      except: ["layouts/screens/", "layouts/catalog.ts"],
      only: ["layouts/", "components/", "sample-icons", "sample-map"],
      not: ["layouts/screens/", "expo-router"],
    },
    // 登记文件要换一屏时可以用路由，管理后台也是这样
    { from: "layouts/screens/", not: ["sample-app/", "app/", "demos/"] },
    { from: "samples/", not: ["sample-app/", "layouts/screens/", "app/", "demos/", "expo-router"] },
    { from: "sample-app/", not: ["layouts/screens/", "app/", "demos/"] },
    { from: "demos/", not: ["layouts/", "sample-app/", "app/", "expo-router"] },
    // 成品的示例和组件的示例一样，不碰页面和路由
    { from: "combos/", not: ["layouts/", "sample-app/", "app/", "demos/", "expo-router"] },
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

/** 展示应用的源码，键是相对 src/ 的路径。app 是 apps/ 里的目录名 */
function showcaseSources(app: string) {
  const dir = resolve(root, `apps/${app}/src`);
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
    const hint = "运行 pnpm gen:exports 更新";
    assert.deepEqual(library.manifest.exports, libraryExports(library), hint);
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

// 移动端每套组件库和它的展示应用只能用自己的前缀，别的几套的和网页端的 ui- 都不能出现
const styles = libraries.map((library) => library.style);
for (const { name, style } of libraries) {
  const foreign = ["ui", ...styles.filter((other) => other !== style)];
  for (const dir of [`packages/${name}`, `apps/showcase-${name}`])
    test(`${dir}：类名和变量名只用 ${style}- 前缀`, () => {
      assert.deepEqual(foreignPrefixes(textFiles(dir), foreign), []);
    });
}

for (const { name, platform, app, catalog, items, namespace, prefix, theme } of targets) {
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

  // 移动端按包安装，不经过 shadcn，说明就写在最上面，由 comments.test.ts 查
  if (platform !== "mobile")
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
    const dir = resolve(root, `apps/${app}/src/demos`);
    const files = existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: "utf8" }) : [];
    const demos = files.filter((file) => file.endsWith(".tsx"));
    assert.deepEqual(demoMismatches(catalog, demos), []);
  });

  // 用组件库拼的成品不在组件库里，登记在展示应用的 combos/products.ts。有这个文件的应用才查
  const products = resolve(root, `apps/${app}/src/combos/products.ts`);
  if (existsSync(products))
    test(`${name}：展示应用里登记的成品，源码和示例都在，不和组件重名`, async () => {
      const src = resolve(root, `apps/${app}/src`);
      const { PRODUCTS } = (await import(products)) as {
        PRODUCTS: Record<string, Record<string, string>>;
      };
      const names = Object.values(PRODUCTS).flatMap((group) => Object.keys(group));
      const demos = readdirSync(resolve(src, "combos/products")).map((file) =>
        file.replace(/\.tsx$/, ""),
      );
      assert.deepEqual(demos.toSorted(), names.toSorted(), "示例和登记的对不上");
      assert.deepEqual(
        names.filter((item) => !existsSync(resolve(src, `components/${item}.tsx`))),
        [],
        "components/ 里找不到源码",
      );
      const taken = new Set(items.map((item) => item.name));
      assert.deepEqual(
        names.filter((item) => taken.has(item)),
        [],
        "和组件库里的文件重名",
      );
    });

  // 矩阵把容器和能放进去的东西一样样排出来，登记在展示应用的 combos/matrices.ts。有这个文件的应用才查
  const matrices = resolve(root, `apps/${app}/src/combos/matrices.ts`);
  if (existsSync(matrices))
    test(`${name}：展示应用里登记的矩阵和文件一一对应，不和组件、成品重名`, async () => {
      const src = resolve(root, `apps/${app}/src`);
      const { MATRICES } = (await import(matrices)) as { MATRICES: Record<string, string> };
      const names = Object.keys(MATRICES);
      const files = readdirSync(resolve(src, "combos/matrices")).map((file) =>
        file.replace(/\.tsx$/, ""),
      );
      assert.deepEqual(files.toSorted(), names.toSorted(), "文件和登记的对不上");
      const taken = new Set(items.map((item) => item.name));
      if (existsSync(products)) {
        const { PRODUCTS } = (await import(products)) as {
          PRODUCTS: Record<string, Record<string, string>>;
        };
        for (const group of Object.values(PRODUCTS))
          for (const item of Object.keys(group)) taken.add(item);
      }
      assert.deepEqual(
        names.filter((item) => taken.has(item)),
        [],
        "和组件或成品重名",
      );
    });

  test(`${name}：展示应用不引用组件的内部部件`, () => {
    assert.deepEqual(importedParts(showcaseSources(app)), []);
  });

  const directions = DIRECTIONS[platform];
  if (directions)
    test(`${name}：展示应用里页面、示例数据和示例应用按规定的方向引用`, () => {
      assert.deepEqual(wrongDirections(showcaseSources(app), directions), []);
    });

  // 网页端的动效写在 CSS 类名里，没有 motion.ts
  if (theme !== "web")
    test(`${name}：动效的时长和缓动与设计变量一致`, { skip: isEmpty }, () => {
      const motion = items.find((item) => item.name === "motion")?.files[0]?.content;
      assert.ok(motion, "找不到 motion.ts");
      assert.deepEqual(motionMismatches(motion, design.tokens), []);
    });
}
