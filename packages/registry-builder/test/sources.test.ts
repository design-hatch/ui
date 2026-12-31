import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { type TestContext, test } from "node:test";
import { demoMismatches, importedParts, wrongDirections } from "../src/checks.ts";
import type { RegistryConfig } from "../src/config.ts";
import {
  buildLibraryItems,
  type Library,
  libraryExports,
  publishedExports,
} from "../src/libraries.ts";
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

const config = {
  namespace: "@ui-test",
  peers: [],
  groups: {
    basic: { title: "基础", components: { button: { title: "按钮" }, link: { title: "链接" } } },
    form: { title: "表单", components: {} },
  },
  theme: { platform: "web", target: "", docs: "" },
} as const satisfies RegistryConfig;

test("登记的和目录里的对不上时说清楚是哪个", (t) => {
  const sources = listSources(
    makeUi(t, ["basic/button.tsx", "form/link.tsx", "common/lib.ts", "parts/wheel.tsx"]),
  );
  assert.deepEqual(groupMismatches(sources.values(), config), [
    "ui/form/link 没有在 registry.ts 的 form 里登记",
    "registry.ts 的 basic 里登记了 link，ui/basic/ 里没有",
  ]);
});

test("示例缺了、放错分类、组件删掉了还留着，都报出来", () => {
  assert.deepEqual(demoMismatches(config, ["basic/button.tsx", "basic/link.tsx"]), []);
  assert.deepEqual(demoMismatches(config, ["button.tsx", "form/link.tsx", "form/old.tsx"]), [
    "缺 basic/button.tsx",
    "缺 basic/link.tsx",
    "多出 button.tsx",
    "多出 form/link.tsx",
    "多出 form/old.tsx",
  ]);
});

test("页面引用内部部件时报出来", () => {
  const files = new Map([
    ["a.tsx", 'import { Button } from "@/components/ui/button";'],
    ["b.tsx", 'import { Wheel } from "@/components/ui/parts/wheel";'],
    ["c.tsx", 'import { Button } from "@ui/mobile-test/button";'],
    ["d.tsx", 'import { Wheel } from "@ui/mobile-test/parts/wheel";'],
    ["e.tsx", 'import { Sheet } from "../../../packages/mobile-test/src/parts/sheet";'],
  ]);
  assert.deepEqual(importedParts(files), [
    "b.tsx: parts/wheel",
    "d.tsx: parts/wheel",
    "e.tsx: parts/sheet",
  ]);
});

test("展示应用里引用了不该引用的目录、包，或者 only 以外的文件时报出来", () => {
  const rules = [
    {
      from: "layouts/",
      except: ["layouts/screens/"],
      only: ["layouts/", "sample-icons"],
      not: ["layouts/screens/", "expo-router"],
    },
    { from: "layouts/screens/", not: ["sample-app/"] },
  ];
  const files = new Map([
    [
      "layouts/home.tsx",
      [
        'import { View } from "react-native";',
        'import { Button } from "@/components/ui/button";',
        'import { BellIcon } from "../sample-icons";',
        'import { attempt } from "./attempt";',
      ].join("\n"),
    ],
    ["layouts/list.tsx", 'import { POSTS } from "../samples/data";'],
    ["layouts/photo.tsx", 'const photo = require("../../assets/photos/a.jpg");'],
    ["layouts/login.tsx", 'import { useRouter } from "expo-router";'],
    ["layouts/tabs.tsx", 'import { Tabs } from "expo-router/js-tabs";'],
    ["layouts/detail.tsx", 'import { Detail } from "./screens/detail";'],
    // 名字只是开头相同的不算
    ["layouts/icons.tsx", 'import { Row } from "../sample-icons-row";'],
    [
      "layouts/screens/home.tsx",
      [
        'import { useRouter } from "expo-router";',
        'import { POSTS } from "../../samples/data";',
        'import { useSession } from "../../sample-app/session";',
      ].join("\n"),
    ],
    ["app/index.tsx", 'import { useSession } from "../sample-app/session";'],
  ]);
  assert.deepEqual(wrongDirections(files, rules), [
    "layouts/list.tsx → samples/data",
    "layouts/photo.tsx → ../assets/photos/a.jpg",
    "layouts/login.tsx → expo-router",
    "layouts/tabs.tsx → expo-router/js-tabs",
    "layouts/detail.tsx → layouts/screens/detail",
    "layouts/icons.tsx → sample-icons-row",
    "layouts/screens/home.tsx → sample-app/session",
  ]);
});

/** 临时建一套组件库，files 是 src/ 里的文件和内容 */
function makeLibrary(t: TestContext, files: Record<string, string>): Library {
  const dir = mkdtempSync(join(tmpdir(), "library-"));
  t.after(() => rmSync(dir, { recursive: true }));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, "src", file)), { recursive: true });
    writeFileSync(join(dir, "src", file), content);
  }
  return {
    name: "mobile-test",
    platform: "mobile",
    style: "test",
    dir,
    catalog: { groups: { basic: config.groups.basic }, shared: ["lib"] },
    manifest: {
      name: "@ui/mobile-test",
      exports: {},
      peerDependencies: { react: ">=19" },
    },
  };
}

test("组件库对外的是登记的组件和零件，路径不带分类", (t) => {
  const library = makeLibrary(t, {
    "basic/button.tsx": "",
    "basic/link.tsx": "",
    "common/lib.ts": "",
    "parts/wheel.tsx": "",
    "theme.css": "",
  });
  assert.deepEqual(libraryExports(library), {
    "./button": "./src/basic/button.tsx",
    "./lib": "./src/common/lib.ts",
    "./link": "./src/basic/link.tsx",
    "./theme.css": "./src/theme.css",
    "./package.json": "./package.json",
  });
});

test("发布出去的 exports 指向编译后的文件，样式和 package.json 照原样", () => {
  assert.deepEqual(
    publishedExports({
      "./button": "./src/basic/button.tsx",
      "./lib": "./src/common/lib.ts",
      "./theme.css": "./src/theme.css",
      "./package.json": "./package.json",
    }),
    {
      "./button": { types: "./dist/basic/button.d.ts", default: "./dist/basic/button.js" },
      "./lib": { types: "./dist/common/lib.d.ts", default: "./dist/common/lib.js" },
      "./theme.css": "./dist/theme.css",
      "./package.json": "./package.json",
    },
  );
});

test("还没做主题和组件的库只对外 package.json", (t) => {
  const library = makeLibrary(t, {});
  mkdirSync(join(library.dir, "src"));
  assert.deepEqual(libraryExports(library), { "./package.json": "./package.json" });
});

test("组件库里引用没写进 package.json 的包、指不到源码的路径都报错", (t) => {
  const files = { "basic/button.tsx": "", "basic/link.tsx": "" };
  const build = (content: string) =>
    buildLibraryItems(makeLibrary(t, { ...files, "common/lib.ts": content }));
  const items = build('import { memo } from "react";\nimport "../basic/button";');
  assert.equal(items.length, 3);
  assert.deepEqual(
    build('import { Button } from "../basic/button";').find((item) => item.name === "lib")
      ?.registryDependencies,
    ["@ui/mobile-test/button"],
  );
  assert.throws(() => build('import { View } from "react-native";'), /react-native/);
  assert.throws(() => build('import { x } from "@/components/ui/button";'), /没有登记/);
  assert.throws(() => build('import { x } from "../parts/gone";'), /不存在/);
  assert.throws(() => build('import { x } from "../../catalog";'), /不存在/);
});

test("common 里的零件要登记，登记了的要有文件", (t) => {
  const components = { "basic/button.tsx": "", "basic/link.tsx": "" };
  const extra = { ...components, "common/lib.ts": "", "common/field.tsx": "" };
  assert.throws(() => buildLibraryItems(makeLibrary(t, extra)), /common\/field 没有登记/);
  assert.throws(() => buildLibraryItems(makeLibrary(t, components)), /登记了 lib/);
});
