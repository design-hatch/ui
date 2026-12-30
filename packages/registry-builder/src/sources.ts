// 找出 registry/<端>/ui/ 或组件库 src/ 里的源码。里面只有一层目录：对外的组件按分类放，另有两个不登记的目录。
import { readdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import type { Catalog } from "./config.ts";

/** 组件和页面都会用的 */
export const COMMON = "common";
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
        throw new Error(`${basename(ui)}/${entry.name} 要放进分类目录、${COMMON}/ 或 ${PARTS}/`);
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

/**
 * 登记的和目录里的文件对不上的地方，空数组就是一致。
 * file 是登记组件的文件，dir 是源码目录，只用在提示里
 */
export function groupMismatches(
  sources: Iterable<Source>,
  catalog: Catalog,
  { file = "registry.ts", dir = "ui" } = {},
): string[] {
  const found = new Set<string>();
  const problems: string[] = [];
  for (const { name, group } of sources) {
    if (group === COMMON || group === PARTS) continue;
    found.add(`${group}/${name}`);
    if (!catalog.groups[group]?.components[name])
      problems.push(`${dir}/${group}/${name} 没有在 ${file} 的 ${group} 里登记`);
  }
  for (const [group, { components }] of Object.entries(catalog.groups))
    for (const name of Object.keys(components))
      if (!found.has(`${group}/${name}`))
        problems.push(`${file} 的 ${group} 里登记了 ${name}，${dir}/${group}/ 里没有`);
  return problems;
}
