import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseTokens } from "../src/schema.ts";
import { buildTheme, THEMES } from "../src/theme.ts";

const tokens = parseTokens(
  readFileSync(new URL("../../../design/foundations/tokens.json", import.meta.url), "utf8"),
);

/** 取出每处匹配里括号圈住的那一段 */
const captures = (text: string, pattern: RegExp): string[] =>
  [...text.matchAll(pattern)].map((m) => m[1]).filter((name) => name !== undefined);

for (const { file, platform, prefix } of THEMES) {
  test(`${file}：引用的变量都有定义，主题名都带 ${prefix}- 前缀`, () => {
    const css = buildTheme(tokens, platform, prefix);
    const defined = new Set(captures(css, /^\s*(--[\w-]+):/gm));
    for (const used of captures(css, /var\((--[\w-]+)\)/g)) assert.ok(defined.has(used), used);
    for (const name of defined)
      assert.match(
        name,
        new RegExp(
          `^--((color|text-color|radius|text|shadow|font|leading|breakpoint|ease|transition-duration)-)?${prefix}-`,
        ),
      );
    assert.doesNotMatch(css, /undefined|NaN|\[object/);
  });
}

test("native：每个语义色都声明两次，避免被 NativeWind 内联后读不到", () => {
  const css = buildTheme(tokens, "native", "soft");
  for (const name of Object.keys(tokens).filter((n) => /^color-(?!system-)/.test(n))) {
    const prop = name.replace("color-", "--color-soft-");
    assert.equal(css.split(`${prop}:`).length - 1, 2, prop);
  }
});

test("web：每个行高、时长和缓动都能写成类名", () => {
  const css = buildTheme(tokens, "web", "ui");
  for (const name of Object.keys(tokens)) {
    const [, kind, key] = /^(line-height|duration|easing)-(.+)$/.exec(name) ?? [];
    if (kind === "line-height") assert.match(css, new RegExp(`--leading-ui-${key}: [\\d.]+;`));
    if (kind === "duration")
      assert.match(css, new RegExp(`--transition-duration-ui-${key}: \\d+ms;`));
    if (kind === "easing") assert.match(css, new RegExp(`--ease-ui-${key}: cubic-bezier\\(`));
  }
});

test("web：高对比度下，字和图标换成系统色，写在深色后面", () => {
  const [normal = "", contrast = ""] = buildTheme(tokens, "web", "ui").split(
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
  assert.doesNotMatch(buildTheme(tokens, "native", "soft"), /forced-colors|--text-color/);
});
