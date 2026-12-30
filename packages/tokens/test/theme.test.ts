import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseTokens } from "../src/schema.ts";
import { buildTheme, THEMES } from "../src/theme.ts";

const read = (source: string) =>
  parseTokens(readFileSync(new URL(`../../../design/${source}`, import.meta.url), "utf8"));
/** 共用变量，网页端用这一份 */
const shared = read("foundations/tokens.json");
const soft = read("mobile/tokens-soft.json");
const dense = read("mobile/tokens-dense.json");

/** 取出每处匹配里括号圈住的那一段 */
const captures = (text: string, pattern: RegExp): string[] =>
  [...text.matchAll(pattern)].map((m) => m[1]).filter((name) => name !== undefined);

for (const { file, platform, prefix, source } of THEMES) {
  test(`${file}：引用的变量都有定义，主题名都带 ${prefix}- 前缀`, () => {
    const css = buildTheme(read(source), platform, prefix);
    const defined = new Set(captures(css, /^\s*(--[\w-]+):/gm));
    for (const used of captures(css, /var\((--[\w-]+)\)/g)) assert.ok(defined.has(used), used);
    for (const name of defined)
      assert.match(
        name,
        new RegExp(
          `^--((color|text-color|radius|height|text|shadow|font|leading|breakpoint|ease|transition-duration)-)?${prefix}-`,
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
  for (const [prefix, tokens] of [
    ["soft", soft],
    ["dense", dense],
  ] as const) {
    const css = buildTheme(tokens, "native", prefix);
    for (const name of Object.keys(tokens).filter((n) => /^color-(?!system-)/.test(n))) {
      const prop = name.replace("color-", `--color-${prefix}-`);
      assert.equal(css.split(`${prop}:`).length - 1, 2, prop);
    }
  }
});

test("native：高度和圆角能引用别的变量，单位只写在被引用的那个里", () => {
  const softCss = buildTheme(soft, "native", "soft");
  assert.match(softCss, /--height-soft-field: 60px;/);
  assert.match(softCss, /--height-soft-row: var\(--height-soft-control-xl\);/);
  const denseCss = buildTheme(dense, "native", "dense");
  assert.match(denseCss, /--height-dense-field: var\(--height-dense-control-md\);/);
  assert.match(denseCss, /--radius-dense-panel: var\(--radius-dense-md\);/);
  assert.doesNotMatch(softCss + denseCss, /\)px|size-icon|size-touch/);
});

test("native：字体和字重成对换，没有自定义字体时不设 fontFamily", () => {
  const css = buildTheme(soft, "native", "soft");
  for (const [weight, value] of [
    ["regular", 400],
    ["medium", 500],
    ["semibold", 600],
    ["bold", 700],
  ]) {
    assert.match(css, new RegExp(`--soft-font-family-${weight}: initial;`));
    assert.match(css, new RegExp(`--soft-font-weight-${weight}: ${value};`));
    assert.match(css, new RegExp(`@utility font-soft-${weight} \\{`));
  }
  const inter = { type: "string", value: "Inter-SemiBold" };
  assert.match(
    buildTheme({ ...soft, "font-family-sans-semibold": inter }, "native", "soft"),
    /--soft-font-family-semibold: "Inter-SemiBold";/,
  );
});

test("web：每个行高、时长和缓动都能写成类名", () => {
  const css = buildTheme(shared, "web", "ui");
  for (const name of Object.keys(shared)) {
    const [, kind, key] = /^(line-height|duration|easing)-(.+)$/.exec(name) ?? [];
    if (kind === "line-height") assert.match(css, new RegExp(`--leading-ui-${key}: [\\d.]+;`));
    if (kind === "duration")
      assert.match(css, new RegExp(`--transition-duration-ui-${key}: \\d+ms;`));
    if (kind === "easing") assert.match(css, new RegExp(`--ease-ui-${key}: cubic-bezier\\(`));
  }
});

test("web：高对比度下，字和图标换成系统色，写在深色后面", () => {
  const [normal = "", contrast = ""] = buildTheme(shared, "web", "ui").split(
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
  assert.doesNotMatch(buildTheme(soft, "native", "soft"), /forced-colors|--text-color/);
});
