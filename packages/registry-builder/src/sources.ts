// 找出 registry/<端>/ui/ 里的源码。里面只有一层目录：对外的组件按分类放，另有两个不登记的目录。
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import type { RegistryConfig } from "./config.ts";

/** 组件和页面都会用的 */
const COMMON = "common";
/** 只给组件内部用的，页面不能引用 */
export const PARTS = "parts";

export type Source = {
  /** 文件名，不带后缀，也是清单项的名字 */
  name: string;
  /** 在 ui/ 的哪个目录里 */
  group: string;
  /** 装进项目以后在 ui/ 里的位置。分类不带进去，以后调整分类不影响已经装过的项目 */
  target: string;
  /** 源码的绝对路径 */
  path: string;
};

/** ui/ 里的源码，键是引用时写在 @/components/ui/ 后面的那一段，例如 button、parts/wheel */
export function listSources(ui: string): Map<string, Source> {
  const sources = new Map<string, Source>();
  const groups = new Map<string, string>();
  for (const entry of readdirSync(ui, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      if (/\.tsx?$/.test(entry.name))
        throw new Error(`ui/${entry.name} 要放进分类目录、${COMMON}/ 或 ${PARTS}/`);
      continue;
    }
    const group = entry.name;
    for (const file of readdirSync(resolve(ui, group)).filter((file) => /\.tsx?$/.test(file))) {
      const name = file.replace(/\.tsx?$/, "");
      const other = groups.get(name);
      // 装进项目以后不分目录，重名会互相覆盖
      if (other) throw new Error(`${other}/ 和 ${group}/ 里都有 ${name}`);
      groups.set(name, group);
      const prefix = group === PARTS ? `${PARTS}/` : "";
      sources.set(prefix + name, {
        name,
        group,
        target: prefix + file,
        path: resolve(ui, group, file),
      });
    }
  }
  return sources;
}

/** registry.ts 里登记的和目录里的文件对不上的地方，空数组就是一致 */
export function groupMismatches(sources: Iterable<Source>, config: RegistryConfig): string[] {
  const found = new Set<string>();
  const problems: string[] = [];
  for (const { name, group } of sources) {
    if (group === COMMON || group === PARTS) continue;
    found.add(`${group}/${name}`);
    if (!config.groups[group]?.components[name])
      problems.push(`ui/${group}/${name} 没有在 registry.ts 的 ${group} 里登记`);
  }
  for (const [group, { components }] of Object.entries(config.groups))
    for (const name of Object.keys(components))
      if (!found.has(`${group}/${name}`))
        problems.push(`registry.ts 的 ${group} 里登记了 ${name}，ui/${group}/ 里没有`);
  return problems;
}
