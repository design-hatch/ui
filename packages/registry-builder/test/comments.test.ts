import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { test } from "node:test";
import { BASES } from "../src/boundaries.ts";
import { misplacedHeaders, missingComments } from "../src/comments.ts";
import { root } from "../src/items.ts";
import { loadLibraries, NOT_REFINED } from "../src/libraries.ts";

const one = (content: string) => new Map([["src/sample.tsx", content]]);

test("没写注释的字段查得出，写在参数后面、套在里面的也算", () => {
  const samples: [string, RegExp][] = [
    ["type A = { size: number };", /^src\/sample\.tsx:1 字段 size /],
    ["type A = {\n  /** 大小 */\n  size: number;\n  gap?: number;\n};", /:4 字段 gap /],
    ["function f({ on }: { on: boolean }) {}", /字段 on /],
    ["type A = {\n  /** 位置 */\n  at: { x: number };\n};", /字段 x /],
    ["type A = {\n  // 大小\n  size: number;\n};", /字段 size /],
  ];
  for (const [content, about] of samples) {
    const found = missingComments(one(content));
    assert.equal(found.length, 1, content);
    assert.match(found[0] ?? "", about);
  }
});

test("取值没列在最外面的注释里查得出", () => {
  const samples: [string, RegExp[]][] = [
    ['type Size = "lg" | "sm";', [/Size 的取值 lg /, /取值 sm /]],
    ['/**\n * 大小\n *\n * - `lg`：高 48\n */\ntype Size = "lg" | "sm";', [/取值 sm /]],
    // 写在每个值上面的，提示里看不到
    [
      '/** 大小 */\ntype Size =\n  /** 高 48 */\n  | "lg"\n  /** 高 32 */\n  | "sm";',
      [/取值 lg /, /取值 sm /],
    ],
    ["type A = {\n  /** 边长 */\n  size: 16 | 20;\n};", [/取值 16 /, /取值 20 /]],
    ['type Checked = boolean | "mixed";', [/取值 true /, /取值 false /, /取值 mixed /]],
  ];
  for (const [content, about] of samples) {
    const found = missingComments(one(content));
    assert.equal(found.length, about.length, content);
    about.forEach((pattern, index) => assert.match(found[index] ?? "", pattern));
  }
});

test("导出的别名也要列出取值，类型在基础库里也找得到；引用它的字段不用再列", () => {
  const base = new Map([["base/sample.ts", 'export type Side = "top" | "bottom";']]);
  const content = "export type Place = Side;\ntype A = {\n  /** 哪一边 */\n  at: Place;\n};";
  assert.deepEqual(
    missingComments(one(content), base).map((text) => /:\d+ \w+ 的取值 \w+/.exec(text)?.[0]),
    [":1 Place 的取值 top", ":1 Place 的取值 bottom"],
  );
});

test("写全了的、函数里面临时用的、只列属性名的都不报", () => {
  for (const content of [
    '/**\n * 大小\n *\n * - `lg`：高 48\n * - `sm`：高 32\n */\ntype Size = "lg" | "sm" | undefined;',
    "type A = {\n  /** 大小 */\n  size: number | undefined;\n};",
    "function f() {\n  const [a] = useState<{ key: number }>();\n}",
    'type A = Omit<B, "size" | "gap">;',
  ])
    assert.deepEqual(missingComments(one(content)), [], content);
});

test("文件的说明要用多行注释写在 import 上面", () => {
  const wrong: [string, RegExp][] = [
    ['// 说明\n\nimport a from "a";\n', /单行注释/],
    ['/** 说明 */\n\nimport a from "a";\n', /写成了/],
    ['/*\n * 说明\n */\nimport a from "a";\n', /没有空行/],
    ['import a from "a";\n\n// 说明\n\nconst b = 1;\n', /:3 .*import 下面/],
  ];
  for (const [content, about] of wrong) {
    const found = misplacedHeaders(one(content));
    assert.equal(found.length, 1, content);
    assert.match(found[0] ?? "", about);
  }
  for (const content of [
    '/*\n * 说明\n */\n\nimport a from "a";\n',
    "/** 一个类型 */\ntype A = string;\n",
    'import a from "a";\n\n// 只说明下面这一个\nconst b = 1;\n',
  ])
    assert.deepEqual(misplacedHeaders(one(content)), [], content);
});

// 仓库现在的代码

const libraries = (await loadLibraries()).filter(({ name }) => !NOT_REFINED.includes(name));

function sourcesOf(dir: string) {
  const paths = globSync("src/**/*.{ts,tsx}", { cwd: resolve(root, dir) }).map(
    (file) => `${dir}/${file.split(sep).join("/")}`,
  );
  return new Map(paths.map((file) => [file, readFileSync(resolve(root, file), "utf8")]));
}

const base = new Map(BASES.flatMap(({ dir }) => [...sourcesOf(dir)]));

for (const dir of [
  ...BASES.map((each) => each.dir),
  ...libraries.map(({ name }) => `packages/${name}`),
])
  test(`${dir}：每个字段和取值都有注释，文件的说明在最上面`, () => {
    const files = sourcesOf(dir);
    assert.ok(files.size > 0);
    assert.deepEqual(missingComments(files, base), []);
    assert.deepEqual(misplacedHeaders(files), []);
  });
