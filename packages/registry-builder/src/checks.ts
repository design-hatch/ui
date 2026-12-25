// 清单要守的几条规则。每个函数返回不合规的地方，空数组就是通过。
import type { RegistryConfig } from "./config.ts";
import type { RegistryItem } from "./items.ts";

/** 清单里的组件和它的源码 */
const sources = (items: RegistryItem[]) =>
  items
    .filter((item) => item.type === "registry:ui")
    .map((item) => ({ name: item.name, content: item.files[0]?.content ?? "" }));

/** 依赖的部件要在同一份清单里 */
export function missingDependencies(items: RegistryItem[], namespace: string): string[] {
  const names = new Set(items.map((item) => `${namespace}/${item.name}`));
  return items.flatMap((item) =>
    (item.registryDependencies ?? [])
      .filter((dep) => !names.has(dep))
      .map((dep) => `${item.name} → ${dep}`),
  );
}

/** 类名开头对应主题里的哪一类变量；没列出的都是颜色 */
const THEME_PREFIXES: Record<string, string[]> = {
  rounded: ["radius"],
  shadow: ["shadow"],
  text: ["text", "color"],
};

/** 组件用到的颜色、圆角、字号、影子要在主题里 */
export function unknownThemeNames(items: RegistryItem[], css: string): string[] {
  const unknown: string[] = [];
  for (const { name: item, content } of sources(items)) {
    for (const [, kind = "", name] of content.matchAll(
      /\b(bg|text|border|rounded|shadow)-ui-([a-z0-9-]+)/g,
    )) {
      const prefixes = THEME_PREFIXES[kind] ?? ["color"];
      if (!prefixes.some((prefix) => css.includes(`--${prefix}-ui-${name}:`)))
        unknown.push(`${item}: ${kind}-ui-${name}`);
    }
    for (const [, token] of content.matchAll(/useColor\("([a-z-]+)"\)/g))
      if (!css.includes(`--color-ui-${token}:`)) unknown.push(`${item}: ${token}`);
  }
  return unknown;
}

/** 颜色不能写死 */
export function hardcodedColors(items: RegistryItem[]): string[] {
  return sources(items)
    .filter(({ content }) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(content))
    .map(({ name }) => name);
}

/** 对外的组件在展示应用里要有同名的示例；demos 是展示应用里已有的示例名 */
export function missingDemos(config: RegistryConfig, demos: readonly string[]): string[] {
  return Object.keys(config.components).filter((name) => !demos.includes(name));
}
