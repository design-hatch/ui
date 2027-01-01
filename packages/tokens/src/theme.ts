// 把变量转成 Tailwind v4 主题。所有名字带 ui- 前缀，避免和项目自己的主题、shadcn 的变量重名。
import { buildGrounds } from "./grounds.ts";
import type { Tokens, TokenValue } from "./schema.ts";

/** native 给 NativeWind，web 给浏览器 */
export type Platform = "native" | "web";

/** 类名和变量名的前缀，各端相同 */
const prefix = "ui";

/**
 * 要生成的全部主题。file 是 dist/ 里的文件名，source 是变量从哪里读，相对 design/：
 * 移动端除了共用变量还有自己的，所以单独读一份
 */
export const THEMES: readonly { file: string; platform: Platform; source: string }[] = [
  { file: "native", platform: "native", source: "mobile/tokens.json" },
  { file: "web", platform: "web", source: "foundations/tokens.json" },
];

/** 网站的断点，设计变量里没有，见 design/web/README.md“尺寸和断点”。单位和 Tailwind 自带的一样用 rem，混用时先后才不会乱 */
const BREAKPOINTS = { tablet: "48rem", desktop: "75rem" };
/**
 * Windows 高对比度下换成系统色的文字和图标。底色和文字由浏览器换，图标自己带的颜色不换：压在实心底色上的白图标，
 * 底色换浅以后就看不见了；深色外观配浅色的高对比度主题时，灰的、彩色的图标都太淡。禁用的字也要用系统的灰色，
 * 不然和能用的一个颜色。状态图标自己画了底（红圆白叹号），那几种 -on-solid 不换。
 * 只换 text- 开头的类名：同一个颜色当底色用时，由浏览器去换
 */
const HIGH_CONTRAST: Readonly<Record<string, string>> = {
  "color-text-primary": "CanvasText",
  "color-text-secondary": "CanvasText",
  "color-text-tertiary": "CanvasText",
  "color-text-inverse": "CanvasText",
  "color-text-disabled": "GrayText",
  "color-brand-text": "CanvasText",
  "color-brand-on-solid": "CanvasText",
  "color-success-text": "CanvasText",
  "color-warning-text": "CanvasText",
  "color-error-text": "CanvasText",
  "color-info-text": "CanvasText",
};
/** 只用来在设计稿里画系统界面，代码里由系统绘制 */
const DESIGN_ONLY = /^(color-system-|font-family-system$)/;

const cssName = (name: string): string | undefined => {
  if (name.startsWith("palette-") || /^shadow-(sm|md|lg)-color$/.test(name))
    return `--${prefix}-${name}`;
  // 用法是 min-h-ui-control-lg。图标和点按区域的尺寸不生成：代码里写的是数字
  const height = /^size-((?:control|field|row)(?:-.+)?)$/.exec(name)?.[1];
  if (height) return `--height-${prefix}-${height}`;
  const m = /^(color|radius)-(.+)$/.exec(name);
  return m ? `--${m[1]}-${prefix}-${m[2]}` : undefined;
};

const refOf = (value: TokenValue): string | undefined => /^\{(.+)\}$/.exec(String(value))?.[1];

/** #RRGGBBAA 等色值统一小写，数字带上单位；{变量名} 转成 var()，单位在被引用的那个里 */
const cssValue = (value: TokenValue, tokens: Tokens, unit = ""): string => {
  const ref = refOf(value);
  if (ref === undefined) return String(value).toLowerCase() + unit;
  const prop = tokens[ref] && cssName(ref);
  if (!prop) throw new Error(`引用了不存在或不导出的变量：${ref}`);
  return `var(${prop})`;
};

export function buildTheme(tokens: Tokens, platform: Platform): string {
  const plain: string[] = [];
  const theme: string[] = [];
  const dark: string[] = [];
  const contrast: string[] = [];
  /** 取不分浅色、深色的变量 */
  const get = (name: string): TokenValue => {
    const value = tokens[name]?.value;
    if (value === undefined) throw new Error(`缺少变量：${name}`);
    if (typeof value === "object") throw new Error(`这个变量不该分浅色、深色：${name}`);
    return value;
  };

  for (const [name, { value }] of Object.entries(tokens)) {
    if (DESIGN_ONLY.test(name)) continue;
    const prop = cssName(name);
    if (!prop) continue;
    const { light, dark: night } =
      typeof value === "object" ? value : { light: value, dark: value };
    const isColor = name.startsWith("color-") || typeof value === "object";
    const unit = /^(radius|size)-/.test(name) ? "px" : "";
    (prop.startsWith(`--${prefix}-`) ? plain : theme).push(
      `${prop}: ${cssValue(light, tokens, unit)};`,
    );
    // NativeWind 会把只声明一次的变量内联并删掉，useColor 就读不到了，所以移动端深浅相同也要写两遍。
    // 高度和圆角只写一遍：内联以后类名照样生效，项目覆盖时等于声明了第二次，会改回变量
    if (isColor && (platform === "native" || night !== light))
      dark.push(`${prop}: ${cssValue(night, tokens)};`);
  }

  for (const name of Object.keys(tokens)) {
    const size = /^font-size-(.+)$/.exec(name)?.[1];
    if (!size) continue;
    theme.push(`--text-${prefix}-${size}: ${get(name)}px;`);
    theme.push(`--text-${prefix}-${size}--line-height: ${get("line-height-normal")};`);
  }
  const shadow = (size: string) =>
    `0px ${get(`shadow-${size}-y`)}px ${get(`shadow-${size}-blur`)}px var(--${prefix}-shadow-${size}-color)`;
  for (const size of ["sm", "md", "lg"]) theme.push(`--shadow-${prefix}-${size}: ${shadow(size)};`);
  const utilities: string[] = [];
  if (platform === "native") {
    // 用法是 font-ui-semibold，字体和字重一起换：React Native 里自定义字体通常每种字重是一个文件。
    // 设计稿的字体名只用来画图，四档还指着 font-family-sans 时用系统字体，所以写 initial，不会生成 fontFamily
    for (const name of Object.keys(tokens)) {
      const weight = /^font-weight-(.+)$/.exec(name)?.[1];
      if (!weight) continue;
      const family = get(`font-family-sans-${weight}`);
      const isDefault = refOf(family) === "font-family-sans";
      plain.push(`--${prefix}-font-family-${weight}: ${isDefault ? "initial" : `"${family}"`};`);
      plain.push(`--${prefix}-font-weight-${weight}: ${get(name)};`);
      utilities.push(
        `@utility font-${prefix}-${weight} {\n  font-family: var(--${prefix}-font-family-${weight});\n  font-weight: var(--${prefix}-font-weight-${weight});\n}\n`,
      );
    }
  }
  if (platform === "web") {
    for (const family of ["sans", "number", "mono"]) {
      const fallback =
        family === "mono" ? "ui-monospace, monospace" : "ui-sans-serif, system-ui, sans-serif";
      theme.push(`--font-${prefix}-${family}: "${get(`font-family-${family}`)}", ${fallback};`);
    }
    // 用法是 font-ui-semibold，只换字重：网页的字体文件由浏览器按字重选，不用像移动端那样一起换字体名
    for (const name of Object.keys(tokens)) {
      const weight = /^font-weight-(.+)$/.exec(name)?.[1];
      if (!weight) continue;
      plain.push(`--${prefix}-font-weight-${weight}: ${get(name)};`);
      theme.push(`--font-weight-${prefix}-${weight}: var(--${prefix}-font-weight-${weight});`);
    }
    // 用法是 leading-ui-tight。字号自带的行高是 normal，标题和长文要另写
    for (const name of Object.keys(tokens)) {
      const key = /^line-height-(.+)$/.exec(name)?.[1];
      if (key) theme.push(`--leading-${prefix}-${key}: ${get(name)};`);
    }
    // 用法是 ui-tablet:flex、max-ui-tablet:hidden
    for (const [key, width] of Object.entries(BREAKPOINTS))
      theme.push(`--breakpoint-${prefix}-${key}: ${width};`);
    // Tailwind 的 text- 先找 --text-color-*，再找 --color-*
    for (const [name, system] of Object.entries(HIGH_CONTRAST)) {
      if (!tokens[name]) throw new Error(`缺少变量：${name}`);
      const prop = `--text-${name.replace("color-", `color-${prefix}-`)}`;
      theme.push(`${prop}: var(${cssName(name)});`);
      dark.push(`${prop}: var(${cssName(name)});`);
      contrast.push(`${prop}: ${system};`);
    }
    // 用法是 duration-ui-fast、ease-ui-enter。移动端不生成：那里的动效由 Reanimated 做，读不到 CSS 变量
    for (const name of Object.keys(tokens)) {
      const [, kind, key] = /^(duration|easing)-(.+)$/.exec(name) ?? [];
      if (kind === "duration")
        theme.push(`--transition-duration-${prefix}-${key}: ${get(name)}ms;`);
      if (kind === "easing") theme.push(`--ease-${prefix}-${key}: ${get(name)};`);
    }
  }

  const block = (lines: string[], indent: string) =>
    lines.map((line) => `${indent}${line}\n`).join("");
  const darkCss =
    platform === "native"
      ? `@media (prefers-color-scheme: dark) {\n  :root {\n${block(dark, "    ")}  }\n}\n`
      : `.dark {\n${block(dark, "  ")}}\n`;
  const contrastCss =
    platform === "native"
      ? ""
      : `\n@media (forced-colors: active) {\n  :root,\n  .dark {\n${block(contrast, "    ")}  }\n}\n`;
  const grounds = platform === "native" ? "" : `\n${buildGrounds(prefix, shadow("sm"))}`;
  const header = `/* 由 pnpm build:tokens 生成，不要手改。换肤时在项目自己的 CSS 里覆盖 --${prefix}-palette-brand-*。 */\n`;
  return (
    `${header}:root {\n${block(plain, "  ")}}\n\n@theme static {\n${block(theme, "  ")}}\n\n${utilities.map((css) => `${css}\n`).join("")}${darkCss}${contrastCss}${grounds}`.trimEnd() +
    "\n"
  );
}
