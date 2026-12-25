import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildTheme } from "../scripts/theme.mjs";

const { tokens } = JSON.parse(readFileSync(new URL("../tokens.json", import.meta.url), "utf8"));

/** 按浅色或深色算出变量的最终色值 */
function resolveColor(name, mode, overrides = {}) {
  const raw = overrides[name] ?? tokens[name].value;
  const value = typeof raw === "object" ? raw[mode] : raw;
  const ref = /^\{(.+)\}$/.exec(value);
  return ref ? resolveColor(ref[1], mode, overrides) : value;
}
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

for (const platform of ["native", "web"]) {
  test(`${platform}：引用的变量都有定义，主题名都带 ui- 前缀`, () => {
    const css = buildTheme(tokens, platform);
    const defined = new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]));
    for (const [, used] of css.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(defined.has(used), used);
    for (const name of defined)
      assert.match(name, /^--(ui|color-ui|radius-ui|text-ui|shadow-ui|font-ui)-/);
    assert.doesNotMatch(css, /undefined|NaN|\[object/);
  });
}

test("正文和按钮文字在浅色、深色下都达到 4.5:1", () => {
  const pairs = [
    ["color-text-primary", "color-bg-surface"],
    ["color-text-secondary", "color-bg-page"],
    ["color-brand-on-solid", "color-brand-solid"],
    ["color-brand-text", "color-brand-muted"],
    ["color-error-text", "color-error-muted"],
    ["color-success-text", "color-success-muted"],
  ];
  for (const mode of ["light", "dark"])
    for (const [fg, bg] of pairs) {
      const ratio = contrast(resolveColor(fg, mode), resolveColor(bg, mode));
      assert.ok(ratio >= 4.5, `${mode} ${fg} / ${bg} = ${ratio.toFixed(2)}`);
    }
});

test("native：每个语义色都声明两次，避免被 NativeWind 内联后读不到", () => {
  const css = buildTheme(tokens, "native");
  for (const name of Object.keys(tokens).filter((n) => /^color-(?!system-)/.test(n))) {
    const prop = name.replace("color-", "--color-ui-");
    assert.equal(css.split(`${prop}:`).length - 1, 2, prop);
  }
});
