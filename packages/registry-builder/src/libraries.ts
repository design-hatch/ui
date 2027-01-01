// 打成包的组件库：packages/ 下带 catalog.ts 的目录。检查和对外路径都从这里读。
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { allComponents, type Catalog } from "./config.ts";
import { readImports } from "./imports.ts";
import { type LibraryItem, root } from "./items.ts";
import { COMMON, groupMismatches, listSources, type Source } from "./sources.ts";

export type Library = {
  /** 目录名，也是端的名字，例如 mobile。展示应用在 apps/showcase-<端> */
  name: string;
  dir: string;
  catalog: Catalog;
  manifest: {
    name: string;
    exports: Record<string, string>;
    dependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
  };
};

/**
 * 还没照“什么能进组件库”改过的端，业务词和注释先不查，改好一个去掉一个。
 * 标准见 docs/structure.md 的“什么能进组件库”
 */
export const NOT_REFINED: readonly string[] = ["admin", "desktop", "web"];

export async function loadLibraries(): Promise<Library[]> {
  const base = resolve(root, "packages");
  const libraries: Library[] = [];
  for (const name of readdirSync(base).sort()) {
    const dir = resolve(base, name);
    const file = resolve(dir, "catalog.ts");
    if (!existsSync(file)) continue;
    const loaded: { default: Catalog } = await import(pathToFileURL(file).href);
    const manifest = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"));
    libraries.push({ name, dir, catalog: loaded.default, manifest });
  }
  return libraries;
}

/** 从库的目录写起的路径，用 / 分隔 */
const within = (dir: string, path: string) => relative(dir, path).split(sep).join("/");

/**
 * package.json 里应有的 exports，指向源码；发布时由 publishedExports 换成指向 dist。
 * 登记的组件和零件对外，路径不带分类；parts/ 不对外
 */
export function libraryExports({
  dir,
  catalog,
}: Pick<Library, "dir" | "catalog">): Record<string, string> {
  const components = allComponents(catalog);
  const open = [...listSources(resolve(dir, "src")).values()]
    .filter(({ name, group }) =>
      group === COMMON ? catalog.shared?.includes(name) : components[name],
    )
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  const files: [string, string][] = [
    ...open.map(({ name, path }): [string, string] => [`./${name}`, `./${within(dir, path)}`]),
    // 还没做主题的库没有这个文件
    ...(existsSync(resolve(dir, "src/theme.css"))
      ? [["./theme.css", "./src/theme.css"] as [string, string]]
      : []),
    ["./package.json", "./package.json"],
  ];
  return Object.fromEntries(files);
}

/** 发布出去的 exports：指向源码的换成编译后的 JS 和类型声明 */
export function publishedExports(
  exports: Record<string, string>,
): Record<string, string | { types: string; default: string }> {
  return Object.fromEntries(
    Object.entries(exports).map(([key, file]) => {
      const built = file.replace(/^\.\/src\//, "./dist/");
      const script = built.replace(/\.tsx?$/, "");
      return [key, script === built ? built : { types: `${script}.d.ts`, default: `${script}.js` }];
    }),
  );
}

/** common/ 里的文件和 catalog.ts 的 shared 对不上的地方：不想对外的放 parts/，不留在 common/ 里 */
export function sharedMismatches(sources: Iterable<Source>, { shared = [] }: Catalog): string[] {
  const found = new Set(
    [...sources].filter(({ group }) => group === COMMON).map(({ name }) => name),
  );
  return [
    ...[...found]
      .filter((name) => !shared.includes(name))
      .map(
        (name) =>
          `src/common/${name} 没有登记：要对外就写进 catalog.ts 的 shared，不对外就挪到 parts/`,
      ),
    ...shared
      .filter((name) => !found.has(name))
      .map((name) => `catalog.ts 的 shared 里登记了 ${name}，src/common/ 里没有`),
  ];
}

/**
 * 组件库的源码，整理成检查要的形状。
 * 登记和目录对不上、引用了没写进 package.json 的包、相对路径指不到 src/ 里的源码，都直接报错
 */
export function buildLibraryItems({ dir, catalog, manifest }: Library): LibraryItem[] {
  const allowed = new Set(Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies }));
  const sources = listSources(resolve(dir, "src"));
  const problems = groupMismatches(sources.values(), catalog);
  problems.push(...sharedMismatches(sources.values(), catalog));
  if (problems.length > 0) throw new Error(problems.join("\n"));
  const bare = (path: string) => path.replace(/\.tsx?$/, "");
  /** 不带扩展名的路径 → 文件名 */
  const names = new Map([...sources.values()].map(({ name, path }) => [bare(path), name]));
  const localName = (from: Source) => (id: string) => {
    if (!id.startsWith(".")) return undefined;
    const name = names.get(bare(resolve(dirname(from.path), id)));
    if (!name) throw new Error(`${from.name} 引用了不存在的 ${id}`);
    return name;
  };

  return [...sources.values()].map((source) => {
    const content = readFileSync(source.path, "utf8");
    readImports(content, allowed, localName(source));
    return { name: source.name, path: within(root, source.path), content };
  });
}
