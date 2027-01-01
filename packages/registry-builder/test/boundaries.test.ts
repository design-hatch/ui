import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { test } from "node:test";
import {
  appearanceInBase,
  BASE,
  BASE_DIR,
  businessNames,
  bypassedBase,
  crossReferences,
  NOT_THROUGH_BASE,
  type Package,
  type Packed,
  packedProblems,
} from "../src/boundaries.ts";
import { root } from "../src/items.ts";
import { loadLibraries } from "../src/libraries.ts";

const libraries = await loadLibraries();
const styles = libraries.map((library) => library.style);
const packages: Package[] = [
  { dir: BASE_DIR, name: BASE },
  ...libraries.map(({ name, manifest }) => ({ dir: `packages/${name}`, name: manifest.name })),
];

/** 一个包里要查的文件，键是相对仓库根目录的路径 */
function filesOf(dir: string) {
  const found = globSync(["{src,examples}/**/*.{ts,tsx,css}", "catalog.ts", "package.json"], {
    cwd: resolve(root, dir),
  }).map((file) => `${dir}/${file.split(sep).join("/")}`);
  assert.notDeepEqual(found, []);
  return new Map(found.map((file) => [file, readFileSync(resolve(root, file), "utf8")]));
}

/** 查出来的每一处都写着“文件:行” */
function reports(found: string[], at: string, about: RegExp) {
  assert.ok(
    found.some((text) => text.startsWith(`${at} `) && about.test(text)),
    `应该在 ${at} 查出 ${about}，查出了 ${JSON.stringify(found, null, 2)}`,
  );
  for (const text of found) assert.match(text, /；/, "要写清怎么改");
}

// 一、基础库不带外观

const inBase = (content: string, file = "sample.tsx") =>
  appearanceInBase(new Map([[`${BASE_DIR}/src/${file}`, content]]), ["soft", "dense"]);

test("基础库里的类名、颜色值、字号、组件库前缀和 NativeWind 都查得出", () => {
  const samples: [string, RegExp][] = [
    ['const a = <View className="p-2" />;', /className/],
    ["type Props = { labelClassName?: string };", /labelClassName/],
    ["const a = { classNames };", /classNames/],
    ['const a = "#1a2B3c";', /颜色值 #1a2B3c/],
    ['const a = "0 0 4px rgba(0, 0, 0, 0.2)";', /颜色值/],
    ['const a = { backgroundColor: "white" };', /颜色值 white/],
    ['const a = <Path fill="transparent" />;', /颜色值 transparent/],
    ['const a = <Text color={on ? "red" : other} />;', /颜色值 red/],
    ['function f({ tintColor = "black" }) {}', /颜色值 black/],
    ["const a = { fontSize: 14 };", /字号/],
    ['const a = "bg-soft-bg-page";', /前缀/],
    ["const a = `--dense-${name}`;", /前缀/],
    ['import { cssInterop } from "nativewind";', /引用了 nativewind/],
    ['import "react-native-css/components";', /引用了 react-native-css/],
  ];
  for (const [sample, about] of samples)
    reports(inBase(`\n${sample}`), `${BASE_DIR}/src/sample.tsx:2`, about);
});

test("注释和说明里提到、长得像的写法不报", () => {
  const samples = [
    "// className、soft-、#fff、fontSize 都留在组件库\nexport const a = 1;",
    "/** 组件库的 bg-soft-bg-page 或 rgb() 由外面传，不引用 nativewind */\nexport const a = 1;",
    "const a = <Backdrop color={color} style={{ backgroundColor: theme.color }} />;",
    'const a = { colorScheme: "dark" };',
    'const a = <View color={mode === "dark" ? light : night} />;',
    'const a = ["microsoft-login", "#title", "issue #12", "software"];',
    'const a = { accessibilityLabel: "关闭", size: 14 };',
  ];
  for (const sample of samples) assert.deepEqual(inBase(sample), [], `不该报：${sample}`);
});

test("基础库的 package.json 和样式文件", () => {
  const manifest = '{\n  "peerDependencies": {\n    "nativewind": "^5.0.0"\n  }\n}';
  reports(inBase(manifest, "package.json"), `${BASE_DIR}/src/package.json:3`, /依赖了 nativewind/);
  reports(inBase(".a {}", "a.css"), `${BASE_DIR}/src/a.css:1`, /样式文件/);
});

// 二、引用方向

const sample: Package[] = [
  { dir: "packages/base-native", name: BASE },
  { dir: "packages/mobile-soft", name: "@ui/mobile-soft" },
  { dir: "packages/mobile-dense", name: "@ui/mobile-dense" },
];
const crossing = (path: string, content: string) =>
  crossReferences(new Map([[path, content]]), sample);

test("基础库引用组件库、组件库互相引用都查得出", () => {
  const base = "packages/base-native/src/a.ts";
  const dense = "packages/mobile-dense/src/basic/a.tsx";
  const samples: [string, string][] = [
    [base, 'import { cx } from "@ui/mobile-soft/lib";'],
    [base, 'export * from "@ui/mobile-dense/button";'],
    [base, 'const a = import("../../mobile-soft/src/common/lib.ts");'],
    [base, 'type A = import("@ui/mobile-soft/text").TextProps;'],
    [dense, 'import type { ButtonProps } from "@ui/mobile-soft/button";'],
    [dense, 'const a = require("../../../mobile-soft/src/basic/button");'],
    ["packages/mobile-dense/src/theme.css", '@import "@ui/mobile-soft/theme.css";'],
  ];
  for (const [path, content] of samples)
    reports(crossing(path, `\n${content}`), `${path}:2`, /(引用了|依赖了)/);
  const manifest = '{\n  "devDependencies": {\n    "@ui/mobile-soft": "workspace:*"\n  }\n}';
  const path = "packages/mobile-dense/package.json";
  reports(crossing(path, manifest), `${path}:3`, /依赖了 @ui\/mobile-soft/);
});

test("引用基础库、引用自己、注释里提到别的库不报", () => {
  const path = "packages/mobile-dense/src/basic/a.tsx";
  const content = [
    'import { Overlay } from "@ui/base-native/overlay";',
    'import { cx } from "../common/lib";',
    'import { a } from "@ui/mobile-dense/text";',
    '// 照 @ui/mobile-soft/button 写：import x from "@ui/mobile-soft/button"',
    'const hint = "参考 @ui/mobile-soft";',
  ].join("\n");
  assert.deepEqual(crossing(path, content), []);
  assert.deepEqual(
    crossing("packages/mobile-dense/src/theme.css", '/* @import "@ui/mobile-soft/theme.css"; */'),
    [],
  );
});

// 三、经过基础库

/** 一套只有这几个文件的库 */
const bypass = (files: Record<string, string>) => bypassedBase(new Map(Object.entries(files)));

test("组件直接用 Modal、Keyboard、usePanGesture 查得出", () => {
  const samples: [string, RegExp][] = [
    ['import { Modal, View } from "react-native";', /用了 Modal/],
    ['import { Modal as Sheet } from "react-native";', /用了 Modal/],
    ['import { Keyboard } from "react-native";', /用了 Keyboard/],
    [
      'import { usePanGesture } from "react-native-gesture-handler";',
      /usePanGesture.*useSheetDrag/,
    ],
    ['export { Modal } from "react-native";', /用了 Modal/],
    ['import * as RN from "react-native"; const a = <RN.Modal />;', /用了 Modal/],
    ['const { Keyboard } = require("react-native");', /用了 Keyboard/],
    ['const a = require("react-native").Keyboard;', /用了 Keyboard/],
  ];
  for (const [content, about] of samples)
    reports(
      bypass({ "src/feedback/dialog.tsx": `\n${content}` }),
      "src/feedback/dialog.tsx:2",
      about,
    );
});

test("common/、parts/ 里的也查", () => {
  const found = bypass({ "src/parts/window.tsx": '\nimport { Modal } from "react-native";' });
  reports(found, "src/parts/window.tsx:2", /用了 Modal/);
});

test("经过基础库的写法、例外的文件、同名的别的东西不报", () => {
  const fine = [
    'import { KeyboardAvoidingView, type ModalProps } from "react-native";',
    'import type { Keyboard } from "react-native";',
    'import { Overlay } from "@ui/base-native/overlay";',
    'import { useKeyboardOverlap } from "@ui/base-native/keyboard";',
    'import { Modal } from "../parts/modal";',
    "// 不直接用 Modal、Keyboard、usePanGesture",
    'const a = <Bar avoidKeyboard title="Modal" />;',
  ].join("\n");
  assert.deepEqual(
    bypass({
      "src/feedback/dialog.tsx": fine,
      "src/parts/modal.tsx": "export const Modal = () => null;",
      "src/common/snap-sheet.tsx": 'import { usePanGesture } from "react-native-gesture-handler";',
    }),
    [],
  );
});

// 四、名字不带业务

/** 一套只有这几个文件的库 */
const named = (files: Record<string, string>) => businessNames(new Map(Object.entries(files)));

test("文件名、导出的名字、参数名、取值和登记的标题里的业务词都查得出", () => {
  const path = "packages/mobile-soft/src/list/row.tsx";
  const samples: [string, RegExp][] = [
    ["export function PhotoCard() {}", /导出的名字 PhotoCard 里有业务词 photo/],
    ["export const useChatInput = () => {};", /导出的名字 useChatInput 里有业务词 chat/],
    ["export type CommentItemProps = {};", /导出的名字 CommentItemProps 里有业务词 comment/],
    ["export type RowProps = { unread?: number };", /参数名 unread 里有业务词 unread/],
    ["export type RowProps = { avatar?: ReactNode };", /参数名 avatar 里有业务词 avatar/],
    ["export type RowProps = { onSignIn?: () => void };", /参数名 onSignIn 里有业务词 sign-in/],
    ['export type RowVariant = "plain" | "map-marker";', /取值 map-marker 里有业务词 map/],
    ['export type RowProps = { inset?: "inset-cover" };', /取值 inset-cover 里有业务词 cover/],
    ["export interface RowProps {\n  products: string[];\n}", /参数名 products 里有业务词 product/],
  ];
  for (const [sample, about] of samples) {
    const line = sample.includes("\n") ? 3 : 2;
    reports(named({ [path]: `\n${sample}` }), `${path}:${line}`, about);
  }
  const upload = "packages/mobile-soft/src/form/avatar-upload.tsx";
  reports(named({ [upload]: "export const a = 1;" }), `${upload}:1`, /文件名 avatar-upload/);
  const catalog = "packages/mobile-soft/catalog.ts";
  const content = [
    "export default {",
    "  groups: {",
    '    scene: { title: "场景", components: { "scan-frame": { title: "扫码框 ScanFrame" } } },',
    '    list: { title: "列表", components: { row: { title: "图文列表项 Row" } } },',
    "  },",
    '  shared: ["permission"],',
    "};",
  ].join("\n");
  const found = named({ [catalog]: content });
  reports(found, `${catalog}:3`, /登记的 scan-frame 里有业务词 scan/);
  reports(found, `${catalog}:3`, /登记的 扫码框 ScanFrame 里有业务词/);
  reports(found, `${catalog}:4`, /登记的 图文列表项 Row 里有业务词 图文/);
  reports(found, `${catalog}:6`, /登记的 permission 里有业务词 permission/);
});

test("只是字母相同、组件自己的名字、图标、内部的名字和注释不报", () => {
  const files = {
    "packages/mobile-soft/src/display/avatar.tsx": [
      "/** 头像，不是 avatar-upload，也不放 unread */",
      "export type AvatarProps = { image?: number; badge?: ReactNode; placement?: 'top' };",
      "export function Avatar() {}",
      "export function AvatarGroup() {}",
    ].join("\n"),
    "packages/mobile-soft/src/form/text-field.tsx": [
      "export type TextFieldProps = { placeholder?: string; message?: string; onReselect?: () => void };",
      'export type Surface = "page" | "image" | "media";',
      "const photo = 1;",
      "type Local = { unread: number };",
      "function Comment() {}",
      'const label = "上传";',
    ].join("\n"),
    "packages/mobile-soft/src/common/icons.tsx":
      "export function MapPinIcon() {}\nexport function UploadIcon() {}\nexport function UserIcon() {}",
    "packages/mobile-soft/catalog.ts":
      'export default { groups: { display: { title: "展示", components: { avatar: { title: "头像 Avatar、头像组 AvatarGroup" } } } }, shared: ["icons"] };',
    "packages/mobile-soft/package.json": '{ "name": "@ui/mobile-soft", "keywords": ["upload"] }',
  };
  assert.deepEqual(named(files), []);
});

// 五、打好的包

const base = new Map([
  [
    "src/queue.ts",
    `export function createQueue<T>(limit: number) {
  const waiting: T[] = [];
  return {
    push: (item: T) => (waiting.length < limit ? waiting.push(item) : -1),
    take: () => waiting.shift(),
  };
}`,
  ],
]);
/** 上面那个函数编译后的样子，换了名字 */
const copy = `function makeQueue(limit) {
    const waiting = [];
    return {
        push: (item) => (waiting.length < limit ? waiting.push(item) : -1),
        take: () => waiting.shift(),
    };
}`;
const packed = (change: Partial<Packed> & { code?: string }) =>
  packedProblems({
    name: "@ui/mobile-soft",
    manifest: { peerDependencies: { [BASE]: "^0.1.0" } },
    files: new Map([["dist/a.js", change.code ?? ""]]),
    paths: [],
    base,
    ...change,
  });

test('包里的 "@/" 引用查得出', () => {
  for (const [path, content] of [
    ["dist/a.js", 'import { cx } from "@/components/ui/lib";'],
    ["dist/a.d.ts", 'export type A = import("@/components/ui/lib").A;'],
    ["dist/theme.css", '@source "@/components";'],
  ] as const)
    reports(packed({ files: new Map([[path, `\n${content}`]]) }), `${path}:2`, /不能有 "@\/"/);
});

test("基础库被打进组件库的包里查得出", () => {
  const found = (change: Parameters<typeof packed>[0], about: RegExp) => {
    const problems = packed(change);
    assert.ok(
      problems.some((text) => about.test(text)),
      `应该查出 ${about}，查出了 ${JSON.stringify(problems)}`,
    );
  };
  found({ code: copy }, /makeQueue 和基础库 src\/queue\.ts 的 createQueue 一样/);
  found({ code: 'import { a } from "../../base-native/src/queue";' }, /指到了包外面/);
  found({ paths: ["node_modules/@ui/base-native/dist/queue.js"] }, /打进了包里/);
  found({ manifest: { dependencies: { [BASE]: "^0.1.0" } } }, /dependencies 里有/);
  found({ manifest: { bundleDependencies: [BASE] } }, /bundleDependencies 里有/);
  found({ manifest: {}, code: `import "${BASE}/keyboard";` }, /peerDependencies 里却没有/);
});

test("按包名引用基础库、自己写的函数、注释里提到不报；基础库自己的包不查重复", () => {
  const fine = [
    `import { createQueue } from "${BASE}/overlay-queue";`,
    '// 和 "@/components/ui/lib"、../../base-native/src 无关',
    'const path = "@/";',
    "export function own(value) { return value; }",
  ].join("\n");
  assert.deepEqual(packed({ code: fine }), []);
  assert.deepEqual(packed({ name: BASE, manifest: {}, code: copy }), []);
});

// 仓库现在的代码

test("基础库不带外观", () => {
  assert.deepEqual(appearanceInBase(filesOf(BASE_DIR), styles), []);
});

test("基础库不引用组件库，组件库之间不互相引用", () => {
  const files = new Map(packages.flatMap(({ dir }) => [...filesOf(dir)]));
  assert.deepEqual(crossReferences(files, packages), []);
});

test("例外的文件还在直接用，改好了就从例外里去掉", () => {
  const found = libraries.flatMap(({ name }) => bypassedBase(filesOf(`packages/${name}`), []));
  assert.deepEqual(
    NOT_THROUGH_BASE.filter((file) => !found.some((text) => text.includes(`/${file}.ts`))),
    [],
  );
});

for (const { name } of libraries)
  test(`${name}：文件名、组件名、参数名和取值里没有业务词`, () => {
    assert.deepEqual(businessNames(filesOf(`packages/${name}`)), []);
  });

for (const { name } of libraries)
  test(`${name}：组件经过基础库，不直接用 Modal、Keyboard、usePanGesture`, () => {
    assert.deepEqual(bypassedBase(filesOf(`packages/${name}`)), []);
  });
