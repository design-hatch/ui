// 把变量转成 Tailwind v4 主题。所有名字带前缀，避免和项目自己的主题、shadcn 的变量重名：
// 网页端用 ui-，移动端每套组件库用自己的风格名，两套能装进同一个应用。
import type { Tokens, TokenValue } from "./schema.ts";

/** native 给 NativeWind，web 给浏览器 */
export type Platform = "native" | "web";

/** 移动端组件库的风格名，也是它的前缀，对应 packages/mobile-<风格名>/。新增一套时只在这里登记 */
export const MOBILE_STYLES = ["soft"] as const;

/** 要生成的全部主题，file 是 dist/ 里的文件名 */
export const THEMES: readonly { file: string; platform: Platform; prefix: string }[] = [
  ...MOBILE_STYLES.map((style) => ({
    file: `native-${style}`,
    platform: "native" as const,
    prefix: style,
  })),
  { file: "web", platform: "web", prefix: "ui" },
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

const cssName = (name: string, prefix: string): string | undefined => {
  if (name.startsWith("palette-") || /^shadow-(sm|md|lg)-color$/.test(name))
    return `--${prefix}-${name}`;
  const m = /^(color|radius)-(.+)$/.exec(name);
  return m ? `--${m[1]}-${prefix}-${m[2]}` : undefined;
};

/** #RRGGBBAA 等色值统一小写；{变量名} 转成 var() */
const cssValue = (value: TokenValue, tokens: Tokens, prefix: string): string => {
  const ref = /^\{(.+)\}$/.exec(String(value))?.[1];
  if (ref === undefined) return String(value).toLowerCase();
  if (!tokens[ref]) throw new Error(`引用了不存在的变量：${ref}`);
  return `var(${cssName(ref, prefix)})`;
};

export function buildTheme(tokens: Tokens, platform: Platform, prefix: string): string {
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
    const prop = cssName(name, prefix);
    if (!prop) continue;
    const isThemed = typeof value === "object";
    const unit = name.startsWith("radius-") ? "px" : "";
    const light = cssValue(isThemed ? value.light : value, tokens, prefix) + unit;
    (prop.startsWith(`--${prefix}-`) ? plain : theme).push(`${prop}: ${light};`);
    // NativeWind 会把只声明一次的变量内联并删掉，useColor 就读不到了，所以移动端深浅相同也要写两遍
    if (isThemed && (platform === "native" || value.dark !== value.light))
      dark.push(`${prop}: ${cssValue(value.dark, tokens, prefix)};`);
  }

  for (const name of Object.keys(tokens)) {
    const size = /^font-size-(.+)$/.exec(name)?.[1];
    if (!size) continue;
    theme.push(`--text-${prefix}-${size}: ${get(name)}px;`);
    theme.push(`--text-${prefix}-${size}--line-height: ${get("line-height-normal")};`);
  }
  for (const size of ["sm", "md", "lg"]) {
    theme.push(
      `--shadow-${prefix}-${size}: 0px ${get(`shadow-${size}-y`)}px ${get(`shadow-${size}-blur`)}px var(--${prefix}-shadow-${size}-color);`,
    );
  }
  if (platform === "web") {
    for (const family of ["sans", "number", "mono"]) {
      const fallback =
        family === "mono" ? "ui-monospace, monospace" : "ui-sans-serif, system-ui, sans-serif";
      theme.push(`--font-${prefix}-${family}: "${get(`font-family-${family}`)}", ${fallback};`);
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
      theme.push(`${prop}: var(${cssName(name, prefix)});`);
      dark.push(`${prop}: var(${cssName(name, prefix)});`);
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
  const header = `/* 由 pnpm build:tokens 生成，不要手改。换肤时在项目自己的 CSS 里覆盖 --${prefix}-palette-brand-*。 */\n`;
  return `${header}:root {\n${block(plain, "  ")}}\n\n@theme static {\n${block(theme, "  ")}}\n\n${darkCss}${contrastCss}`;
}
