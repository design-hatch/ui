import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BRANDS, brandVariables } from "../src/sample-app/brand-colors.ts";

type Mode = "light" | "dark";
type Variables = Record<string, string | undefined>;

/** 移动端的主题：深色只有一段 @media，写在文件最后，没写到的和浅色相同 */
const [base = "", night = ""] = readFileSync(
  new URL("../../../packages/tokens/dist/native-soft.css", import.meta.url),
  "utf8",
).split("@media (prefers-color-scheme: dark)");
const read = (css: string) =>
  Object.fromEntries(
    [...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]),
  );
const THEME: Record<Mode, Variables> = {
  light: read(base),
  dark: { ...read(base), ...read(night) },
};

/** 一直找到写着色值的那一个。variables 里的先算 */
function resolve(mode: Mode, variable: string, variables: Variables = {}): string {
  const value = variables[variable] ?? THEME[mode][variable] ?? "";
  const next = /^var\((.+)\)$/.exec(value)?.[1];
  if (next) return resolve(mode, next, variables);
  assert.match(value, /^#[0-9a-f]{6}$/, variable);
  return value;
}

const luminance = (hex: string) => {
  const channel = (start: number) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
};

const brand = (step: number) => `--soft-palette-brand-${step}`;
const color = (name: string) => `--color-soft-${name}`;
const BOTH = ["light", "dark"] as const;
/** design/foundations/README.md“换肤”那张清单：哪种外观、字或线、底色、至少几比一 */
const CHECKS: [Mode, string, string, number][] = [
  ...BOTH.flatMap((mode) =>
    ["brand-solid", "brand-solid-hover", "brand-solid-pressed"].map(
      (solid): [Mode, string, string, number] => [mode, color("brand-on-solid"), color(solid), 4.5],
    ),
  ),
  ...[brand(50), brand(100), color("bg-surface"), color("bg-page")].map(
    (under): [Mode, string, string, number] => ["light", brand(700), under, 4.5],
  ),
  ...[brand(900), brand(950), color("bg-page"), color("bg-surface"), color("bg-raised")].map(
    (under): [Mode, string, string, number] => ["dark", brand(300), under, 4.5],
  ),
  ...[color("bg-surface"), color("bg-page"), brand(100)].map(
    (under): [Mode, string, string, number] => ["light", brand(600), under, 3],
  ),
  ...[color("bg-page"), color("bg-surface"), color("bg-raised")].map(
    (under): [Mode, string, string, number] => ["dark", brand(400), under, 3],
  ),
];

for (const [name, preset] of Object.entries(BRANDS))
  test(`示例应用的品牌色 ${name}，字和线在浅色、深色下都看得清`, () => {
    const variables = brandVariables(preset);
    for (const [mode, on, under, least] of CHECKS) {
      const [a, b] = [
        luminance(resolve(mode, on, variables)),
        luminance(resolve(mode, under, variables)),
      ];
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      assert.ok(ratio >= least, `${mode} ${on} / ${under} = ${ratio.toFixed(2)}，至少 ${least}`);
    }
  });
