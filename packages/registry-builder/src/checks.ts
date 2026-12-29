// 清单要守的几条规则。每个函数返回不合规的地方，空数组就是通过。
import { posix } from "node:path";
import { allComponents, type RegistryConfig } from "./config.ts";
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
  font: ["font"],
  leading: ["leading"],
  ease: ["ease"],
  duration: ["transition-duration"],
};

/** 组件用到的颜色、圆角、字号、影子要在主题里 */
export function unknownThemeNames(items: RegistryItem[], css: string): string[] {
  const unknown: string[] = [];
  for (const { name: item, content } of sources(items)) {
    for (const [, kind = "", name] of content.matchAll(
      // 中间可以带方向，例如 rounded-t-ui-3xl
      /\b(bg|text|border|rounded|shadow|outline|ring|fill|stroke|divide|caret|font|leading|ease|duration)(?:-[trblxyse]{1,2})?-ui-([a-z0-9-]+)/g,
    )) {
      const prefixes = THEME_PREFIXES[kind] ?? ["color"];
      if (!prefixes.some((prefix) => css.includes(`--${prefix}-ui-${name}:`)))
        unknown.push(`${item}: ${kind}-ui-${name}`);
    }
    // 任意值里直接写变量的，例如 shadow-[inset_0_0_0_2px_var(--color-ui-bg-surface)]
    for (const [, name] of content.matchAll(/var\((--[a-z-]+-ui-[a-z0-9-]+)\)/g))
      if (!css.includes(`${name}:`)) unknown.push(`${item}: ${name}`);
    for (const [, token] of content.matchAll(/useColor\("([a-z-]+)"\)/g))
      if (!css.includes(`--color-ui-${token}:`)) unknown.push(`${item}: ${token}`);
  }
  return unknown;
}

/** 颜色不能写死，登记了 officialColors 的除外 */
export function hardcodedColors(items: RegistryItem[], config: RegistryConfig): string[] {
  const components = allComponents(config);
  return sources(items)
    .filter(({ name }) => !components[name]?.officialColors)
    .filter(({ content }) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(content))
    .map(({ name }) => name);
}

/**
 * motion.ts 里的时长和缓动要和设计变量一致。那里引用了 react-native-reanimated，Node 里加载不了，所以比对源码。
 * tokens 是 tokens.json 里的变量
 */
export function motionMismatches(
  source: string,
  tokens: Readonly<Record<string, { value: unknown }>>,
): string[] {
  return Object.entries(tokens).flatMap(([name, { value }]) => {
    const [, kind, key] = /^(duration|easing)-(.+)$/.exec(name) ?? [];
    if (!kind) return [];
    const expected =
      kind === "duration"
        ? `${key}: ${value}`
        : `${key}: ${String(value).replace("cubic-bezier", "Easing.bezier")}`;
    return source.includes(expected) ? [] : [`${name} 应为 ${value}`];
  });
}

/**
 * 对外的组件在展示应用里都要有示例，分类目录和文件名跟组件的一样；组件删掉了，示例也要删。
 * files 是示例目录里的文件，例如 basic/button.tsx
 */
export function demoMismatches(config: RegistryConfig, files: readonly string[]): string[] {
  const expected = Object.entries(config.groups).flatMap(([group, { components }]) =>
    Object.keys(components).map((name) => `${group}/${name}.tsx`),
  );
  return [
    ...expected.filter((file) => !files.includes(file)).map((file) => `缺 ${file}`),
    ...files.filter((file) => !expected.includes(file)).map((file) => `多出 ${file}`),
  ];
}

/** 展示应用不能引用只给组件内部用的部件；files 是展示应用的源码，键是路径 */
export function importedParts(files: ReadonlyMap<string, string>): string[] {
  return [...files].flatMap(([path, content]) =>
    [...content.matchAll(/"@\/components\/ui\/(parts\/[^"]+)"/g)].map(([, id]) => `${path}: ${id}`),
  );
}

/** 展示应用里一类文件能引用什么。路径都相对 src/，以 / 结尾的是整个目录，包名照原样写 */
export type DirectionRule = {
  /** 管哪些文件，例如 layouts/ */
  from: string;
  /** 其中不管的，例如 layouts/screens/ */
  except?: readonly string[];
  /** 相对路径只能引用这些，不写就不限 */
  only?: readonly string[];
  /** 不能引用的目录、文件或包 */
  not?: readonly string[];
};

const within = (target: string, pattern: string) =>
  pattern.endsWith("/")
    ? target.startsWith(pattern)
    : target === pattern || target.startsWith(`${pattern}/`);

/**
 * 展示应用里的引用方向，例如页面不引用示例数据和路由；files 是展示应用的源码，键是相对 src/ 的路径。
 * 返回不合规的引用，写成“文件 → 引用的东西”
 */
export function wrongDirections(
  files: ReadonlyMap<string, string>,
  rules: readonly DirectionRule[],
): string[] {
  return [...files].flatMap(([path, content]) => {
    const applied = rules.filter(
      ({ from, except = [] }) =>
        within(path, from) && !except.some((skipped) => within(path, skipped)),
    );
    if (applied.length === 0) return [];
    const ids = [...content.matchAll(/(?:from |require\(|^import )"([^"]+)"/gm)].map(
      ([, id = ""]) => id,
    );
    return [...new Set(ids)].flatMap((id) => {
      const relative = id.startsWith(".");
      // 不带扩展名，例如 samples/data；跑到 src/ 外面的以 ../ 开头
      const target = relative ? posix.join(posix.dirname(path), id) : id;
      const wrong = applied.some(
        ({ only, not = [] }) =>
          not.some((pattern) => within(target, pattern)) ||
          (relative && only !== undefined && !only.some((pattern) => within(target, pattern))),
      );
      return wrong ? [`${path} → ${target}`] : [];
    });
  });
}
