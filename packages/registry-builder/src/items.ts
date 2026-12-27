// 读 registry/<端>/，生成 shadcn 命令能安装的清单项。
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import source from "@ui/tokens/source.json" with { type: "json" };
import { allComponents, type RegistryConfig } from "./config.ts";
import { readImports } from "./imports.ts";
import { groupMismatches, listSources } from "./sources.ts";

export const root = resolve(import.meta.dirname, "../../..");

const SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";

export type Registry = {
  /** 端的名字，也是 registry/ 和 r/ 下的目录名 */
  name: string;
  dir: string;
  config: RegistryConfig;
};

type RegistryFile = {
  path: string;
  type: "registry:ui" | "registry:file";
  target?: string;
  content: string;
};

export type RegistryItem = {
  $schema: string;
  name: string;
  type: "registry:ui" | "registry:file";
  title?: string;
  categories?: string[];
  docs?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFile[];
  meta: { designCommit: string };
};

/** 找出所有的端：registry/ 下带 registry.ts 的目录 */
export async function loadRegistries(): Promise<Registry[]> {
  const base = resolve(root, "registry");
  const registries: Registry[] = [];
  for (const name of readdirSync(base).sort()) {
    const dir = resolve(base, name);
    const file = resolve(dir, "registry.ts");
    if (!existsSync(file)) continue;
    const loaded: { default: RegistryConfig } = await import(pathToFileURL(file).href);
    registries.push({ name, dir, config: loaded.default });
  }
  return registries;
}

/** @ui/tokens 生成的主题文件 */
export function readTheme(platform: RegistryConfig["theme"]["platform"]) {
  const file = fileURLToPath(import.meta.resolve(`@ui/tokens/${platform}.css`));
  return { path: relative(root, file).split(sep).join("/"), content: readFileSync(file, "utf8") };
}

export function buildItems({ dir, config }: Registry): RegistryItem[] {
  const dependencies = config.dependencies ?? {};
  const allowed = new Set([...config.peers, ...Object.keys(dependencies)]);
  const meta = { designCommit: source.commit };
  const sources = listSources(resolve(dir, "ui"));
  const problems = groupMismatches(sources.values(), config);
  if (problems.length > 0) throw new Error(problems.join("\n"));
  const components = allComponents(config);

  const items: RegistryItem[] = [...sources.values()].map(({ name, path, target }) => {
    const content = readFileSync(path, "utf8");
    const component = components[name];
    const { local, packages } = readImports(content, allowed);
    const installed = packages.filter((id) => dependencies[id]);
    return {
      $schema: SCHEMA,
      name,
      type: "registry:ui",
      // common/ 和 parts/ 里的没有登记，不带标题和分类
      ...(component && { title: component.title, categories: [component.category] }),
      ...(installed.length > 0 && {
        dependencies: installed.map((id) => `${id}@${dependencies[id]}`),
      }),
      registryDependencies: local
        .map((dep) => {
          const found = sources.get(dep);
          if (!found) throw new Error(`${name} 引用了不存在的 @/components/ui/${dep}`);
          return `${config.namespace}/${found.name}`;
        })
        .sort(),
      // 路径从 ui/ 写起：shadcn 按它认出这是 ui 目录里的文件，装到使用方的 ui 目录下
      files: [{ path: `ui/${target}`, type: "registry:ui", content }],
      meta,
    };
  });

  const theme = readTheme(config.theme.platform);
  items.push({
    $schema: SCHEMA,
    name: "theme",
    type: "registry:file",
    title: "主题变量",
    docs: config.theme.docs,
    files: [
      {
        path: theme.path,
        type: "registry:file",
        target: config.theme.target,
        content: theme.content,
      },
    ],
    meta,
  });
  return items;
}
