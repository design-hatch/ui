// 移动端基础库的源码怎么放：src/ 按行为分目录，目录里直接放的文件就是对外的入口，
// internal/ 里的只给基础库自己用。入口和 package.json 的 exports 都从目录读，不另外登记。
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

/** 不对外的目录：每个分类里可以有一个；src/ 下也有一个，放几个分类共用的 */
export const INTERNAL = "internal";

export type BaseSource = {
  /** 文件名，不带后缀。对外的按它引用，例如 @ui/base-native/overlay */
  name: string;
  /** 从 src/ 写起的路径，用 / 分隔，例如 overlay/internal/overlay-queue.ts */
  file: string;
  /** 在 internal/ 里，不对外 */
  internal: boolean;
};

const isSource = (name: string) => /\.tsx?$/.test(name);

/**
 * 基础库 src/ 里的源码。放错地方、重名都直接报错：
 * 引用时不带目录，测试也按文件名找，所以文件名在整个 src/ 里不能重复
 */
export function listBase(src: string): BaseSource[] {
  const sources: BaseSource[] = [];
  const problems: string[] = [];
  const read = (dir: string) =>
    readdirSync(resolve(src, dir), { withFileTypes: true }).sort((a, b) =>
      a.name < b.name ? -1 : 1,
    );
  const add = (dir: string, internal: boolean) => {
    for (const entry of read(dir)) {
      const file = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (!internal && entry.name === INTERNAL) add(file, true);
        else problems.push(`src/${file}/ 多了一层：分类目录里只能再有 ${INTERNAL}/`);
      } else if (isSource(entry.name)) {
        sources.push({ name: entry.name.replace(/\.tsx?$/, ""), file, internal });
      }
    }
  };

  for (const entry of read(".")) {
    if (entry.isDirectory()) add(entry.name, entry.name === INTERNAL);
    else if (isSource(entry.name))
      problems.push(
        `src/${entry.name} 要放进分类目录；只给基础库自己用的放进那一类的 ${INTERNAL}/`,
      );
  }

  const seen = new Map<string, string>();
  for (const { name, file } of sources) {
    const other = seen.get(name);
    if (other) problems.push(`src/${other} 和 src/${file} 重名，引用时不带目录，要换一个名字`);
    else seen.set(name, file);
  }
  if (problems.length > 0) throw new Error(problems.join("\n"));
  return sources;
}

/**
 * package.json 里应有的 exports，指向源码；发布时由 publishedExports 换成指向 dist。
 * 路径不带分类，以后调整分类，组件库和应用都不用改
 */
export function baseExports(dir: string): Record<string, string> {
  const open = listBase(resolve(dir, "src"))
    .filter(({ internal }) => !internal)
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  return Object.fromEntries([
    ...open.map(({ name, file }) => [`./${name}`, `./src/${file}`]),
    ["./package.json", "./package.json"],
  ]);
}
