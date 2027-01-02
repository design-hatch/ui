import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GROUNDS } from "../src/grounds.ts";
import { parseTokens } from "../src/schema.ts";
import { buildTheme, THEMES } from "../src/theme.ts";

const read = (source: string) =>
  parseTokens(readFileSync(new URL(`../../../design/${source}`, import.meta.url), "utf8"));
/** 共用变量，网页端用这一份 */
const shared = read("foundations/tokens.json");
/** 移动端的变量，共用的加上它自己的几个 */
const mobile = read("mobile/tokens.json");

/** 取出每处匹配里括号圈住的那一段 */
const captures = (text: string, pattern: RegExp): string[] =>
  [...text.matchAll(pattern)].map((m) => m[1]).filter((name) => name !== undefined);

for (const { file, platform, source } of THEMES) {
  test(`${file}：引用的变量都有定义，主题名都带 ui- 前缀`, () => {
    const css = buildTheme(read(source), platform);
    const defined = new Set(captures(css, /^\s*(--[\w-]+):/gm));
    for (const used of captures(css, /var\((--[\w-]+)\)/g)) assert.ok(defined.has(used), used);
    for (const name of defined)
      assert.match(
        name,
        new RegExp(
          `^--((color|text-color|radius|height|text|shadow|font|font-weight|leading|breakpoint|ease|transition-duration)-)?ui-`,
        ),
      );
    assert.doesNotMatch(css, /undefined|NaN|\[object/);
  });
}

for (const { file, source } of THEMES.filter(({ platform }) => platform === "native"))
  test(`${file}：设计稿里的共用变量和 foundations.pen 一致`, () => {
    const own = read(source);
    const copied = Object.fromEntries(Object.keys(shared).map((name) => [name, own[name]]));
    assert.deepEqual(copied, shared, "先在 Pencil 里同步变量，再重新导出，见 docs/development.md");
  });

test("native：每个语义色都声明两次，避免被 NativeWind 内联后读不到", () => {
  const css = buildTheme(mobile, "native");
  for (const name of Object.keys(mobile).filter((n) => /^color-(?!system-)/.test(n))) {
    const prop = name.replace("color-", "--color-ui-");
    assert.equal(css.split(`${prop}:`).length - 1, 2, prop);
  }
});

test("native：高度和圆角能引用别的变量，单位只写在被引用的那个里", () => {
  const css = buildTheme(mobile, "native");
  assert.match(css, /--height-ui-field: 60px;/);
  assert.match(css, /--height-ui-row: var\(--height-ui-control-xl\);/);
  assert.doesNotMatch(css, /\)px|size-icon|size-touch/);
});

test("native：字体和字重成对换，没有自定义字体时不设 fontFamily", () => {
  const css = buildTheme(mobile, "native");
  for (const [weight, value] of [
    ["regular", 400],
    ["medium", 500],
    ["semibold", 600],
    ["bold", 700],
  ]) {
    assert.match(css, new RegExp(`--ui-font-family-${weight}: initial;`));
    assert.match(css, new RegExp(`--ui-font-weight-${weight}: ${value};`));
    assert.match(css, new RegExp(`@utility font-ui-${weight} \\{`));
  }
  const inter = { type: "string", value: "Inter-SemiBold" };
  assert.match(
    buildTheme({ ...mobile, "font-family-sans-semibold": inter }, "native"),
    /--ui-font-family-semibold: "Inter-SemiBold";/,
  );
});

test("web：控件高度和字重能写成类名，项目能改", () => {
  const css = buildTheme(shared, "web");
  for (const size of ["xs", "sm", "md", "lg", "xl"])
    assert.match(css, new RegExp(`--height-ui-control-${size}: \\d+px;`));
  for (const weight of ["regular", "medium", "semibold", "bold"]) {
    assert.match(css, new RegExp(`--ui-font-weight-${weight}: \\d00;`));
    assert.ok(css.includes(`--font-weight-ui-${weight}: var(--ui-font-weight-${weight});`));
  }
});

test("web：每种底都把变量写全，套在一起时不会留下外面那层的值", () => {
  const css = buildTheme(shared, "web");
  const names = (block: string) => captures(block, /(--ui-[\w-]+):/g);
  const [, base = ""] = /@layer base \{([\s\S]*?)\n\}/.exec(css) ?? [];
  assert.ok(names(base).length > 5);
  for (const ground of GROUNDS) {
    const [, body] = new RegExp(`@utility ground-ui-${ground} \\{([^}]*)\\}`).exec(css) ?? [];
    assert.deepEqual(names(body ?? ""), names(base), ground);
  }
});

test("web：凹陷底上，灰的小块、轨道和骨架都不和底一个颜色", () => {
  const css = buildTheme(shared, "web");
  const [, body = ""] = /@utility ground-ui-sunken \{([^}]*)\}/.exec(css) ?? [];
  const values = new Map(
    [...body.matchAll(/(--ui-[\w-]+): (.+);/g)].map(([, name = "", value = ""]) => [name, value]),
  );
  for (const name of ["--ui-neutral-bg", "--ui-track-bg", "--ui-skeleton-bg"]) {
    const value = values.get(name) ?? "initial";
    assert.notEqual(value, "initial", name);
    assert.notEqual(value, values.get("--ui-ground"), name);
  }
});

test("web：每个行高、时长和缓动都能写成类名", () => {
  const css = buildTheme(shared, "web");
  for (const name of Object.keys(shared)) {
    const [, kind, key] = /^(line-height|duration|easing)-(.+)$/.exec(name) ?? [];
    if (kind === "line-height") assert.match(css, new RegExp(`--leading-ui-${key}: [\\d.]+;`));
    if (kind === "duration")
      assert.match(css, new RegExp(`--transition-duration-ui-${key}: \\d+ms;`));
    if (kind === "easing") assert.match(css, new RegExp(`--ease-ui-${key}: cubic-bezier\\(`));
  }
});

test("web：高对比度下，字和图标换成系统色，写在深色后面", () => {
  const [normal = "", contrast = ""] = buildTheme(shared, "web").split(
    "@media (forced-colors: active)",
  );
  for (const [name, system] of [
    ["text-disabled", "GrayText"],
    ["text-secondary", "CanvasText"],
    ["error-text", "CanvasText"],
    ["brand-on-solid", "CanvasText"],
  ]) {
    // 平时和原来的颜色一样，浅色、深色各写一遍
    assert.equal(normal.split(`--text-color-ui-${name}: var(--color-ui-${name});`).length - 1, 2);
    assert.match(contrast, new RegExp(`--text-color-ui-${name}: ${system};`));
  }
  assert.match(contrast, /:root,\s+\.dark \{/);
  // 状态图标自己画了底，上面的符号留着原来的颜色
  assert.doesNotMatch(contrast, /error-on-solid/);
  assert.doesNotMatch(buildTheme(mobile, "native"), /forced-colors|--text-color/);
});
