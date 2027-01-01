// 找出组件库 src/ 里的源码。里面只有一层目录：对外的组件按分类放，不登记的另放。
import { readdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import type { Catalog } from "./config.ts";

/** 组件和页面都会用的 */
export const COMMON = "common";
/** 只给组件内部用的，页面不能引用 */
export const PARTS = "parts";

export type Source = {
  /** 文件名，不带后缀 */
  name: string;
  /** 在 src/ 的哪个目录里 */
  group: string;
  /** 源码的绝对路径 */
  path: string;
};

/** src/ 里的源码，键是文件名 */
export function listSources(src: string): Map<string, Source> {
  const sources = new Map<string, Source>();
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      if (/\.tsx?$/.test(entry.name))
        throw new Error(`${basename(src)}/${entry.name} 要放进分类目录、${COMMON}/ 或 ${PARTS}/`);
      continue;
    }
    const group = entry.name;
    for (const file of readdirSync(resolve(src, group)).filter((file) => /\.tsx?$/.test(file))) {
      const name = file.replace(/\.tsx?$/, "");
      const other = sources.get(name)?.group;
      // 引用时不写分类，重名就分不清是哪一个
      if (other) throw new Error(`${other}/ 和 ${group}/ 里都有 ${name}`);
      sources.set(name, { name, group, path: resolve(src, group, file) });
    }
  }
  return sources;
}

/** 登记的和目录里的文件对不上的地方，空数组就是一致 */
export function groupMismatches(sources: Iterable<Source>, catalog: Catalog): string[] {
  const found = new Set<string>();
  const problems: string[] = [];
  for (const { name, group } of sources) {
    if (group === COMMON || group === PARTS) continue;
    found.add(`${group}/${name}`);
    if (!catalog.groups[group]?.components[name])
      problems.push(`src/${group}/${name} 没有在 catalog.ts 的 ${group} 里登记`);
  }
  for (const [group, { components }] of Object.entries(catalog.groups))
    for (const name of Object.keys(components))
      if (!found.has(`${group}/${name}`))
        problems.push(`catalog.ts 的 ${group} 里登记了 ${name}，src/${group}/ 里没有`);
  return problems;
}
