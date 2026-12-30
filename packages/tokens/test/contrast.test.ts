import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseTokens, type Token } from "../src/schema.ts";

const tokens = parseTokens(
  readFileSync(new URL("../../../design/foundations/tokens.json", import.meta.url), "utf8"),
);

/** 按浅色或深色算出变量的最终色值 */
function resolveColor(
  name: string,
  mode: "light" | "dark",
  overrides: Record<string, Token["value"]> = {},
): string {
  const raw = overrides[name] ?? tokens[name]?.value;
  if (raw === undefined) throw new Error(`缺少变量：${name}`);
  const value = String(typeof raw === "object" ? raw[mode] : raw);
  const ref = /^\{(.+)\}$/.exec(value)?.[1];
  return ref === undefined ? value : resolveColor(ref, mode, overrides);
}
const luminance = (hex: string): number => {
  const channel = (start: number) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
};
const contrast = (a: string, b: string): number => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

test("正文和按钮文字在浅色、深色下都达到 4.5:1", () => {
  const pairs: [string, string][] = [
    ["color-text-primary", "color-bg-surface"],
    ["color-text-secondary", "color-bg-page"],
    ["color-brand-on-solid", "color-brand-solid"],
    ["color-brand-text", "color-brand-muted"],
    ["color-error-text", "color-error-muted"],
    ["color-success-text", "color-success-muted"],
  ];
  for (const mode of ["light", "dark"] as const)
    for (const [fg, bg] of pairs) {
      const ratio = contrast(resolveColor(fg, mode), resolveColor(bg, mode));
      assert.ok(ratio >= 4.5, `${mode} ${fg} / ${bg} = ${ratio.toFixed(2)}`);
    }
});

test("品牌色画的细线在各层底色上达到 3:1，亮的品牌色也一样", () => {
  // 一套橙色，属于 design/foundations/README.md“换肤”里亮的品牌色
  const orange = { "palette-brand-400": "#ff8a3d", "palette-brand-600": "#d95408" };
  for (const palette of [{}, orange])
    for (const mode of ["light", "dark"] as const)
      for (const bg of ["color-bg-page", "color-bg-surface", "color-bg-raised"]) {
        const ratio = contrast(
          resolveColor("color-border-selected", mode, palette),
          resolveColor(bg, mode, palette),
        );
        assert.ok(ratio >= 3, `${mode} color-border-selected / ${bg} = ${ratio.toFixed(2)}`);
      }
});

test("禁用的底色和卡片、弹层分得开，禁用文字还认得出", () => {
  for (const mode of ["light", "dark"] as const) {
    const box = resolveColor("color-bg-disabled", mode);
    for (const bg of ["color-bg-surface", "color-bg-raised"]) {
      const ratio = contrast(box, resolveColor(bg, mode));
      assert.ok(ratio >= 1.2, `${mode} color-bg-disabled / ${bg} = ${ratio.toFixed(2)}`);
    }
    const text = contrast(resolveColor("color-text-disabled", mode), box);
    assert.ok(text >= 2.2, `${mode} color-text-disabled / color-bg-disabled = ${text.toFixed(2)}`);
  }
});
