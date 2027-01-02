// 基础库的源码怎么放：移动端的入口直接放在 src/ 下，网页端的按行为分目录，放在分类目录里；
// internal/ 里的只给基础库自己用。入口和 package.json 的 exports 都从目录读，不另外登记。
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

/** 不对外的目录：src/ 下可以有一个；分了目录的，每个分类里也可以有一个 */
export const INTERNAL = "internal";

export type BaseSource = {
  /** 文件名，不带后缀。对外的按它引用，例如 @ui/base-native/overlay */
  name: string;
  /** 从 src/ 写起的路径，用 / 分隔，例如 internal/overlay-queue.ts */
  file: string;
  /** 在 internal/ 里，不对外 */
  internal: boolean;
};

const isSource = (name: string) => /\.tsx?$/.test(name);

/**
 * 基础库 src/ 里的源码。入口要么都直接放在 src/ 下，要么都放进分类目录，不能混着放。放错地方、重名都直接报错：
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

  const top = read(".");
  const loose = top.filter((entry) => !entry.isDirectory() && isSource(entry.name));
  const categories = top.filter((entry) => entry.isDirectory() && entry.name !== INTERNAL);
  for (const entry of top) if (entry.isDirectory()) add(entry.name, entry.name === INTERNAL);
  for (const { name } of loose)
    sources.push({ name: name.replace(/\.tsx?$/, ""), file: name, internal: false });
  if (loose.length > 0 && categories.length > 0) {
    const names = (entries: typeof top) => entries.map(({ name }) => `src/${name}`).join("、");
    problems.push(
      `${names(loose)} 直接放在 src/ 下，${names(categories)} 是分类目录，两种放法不能混着用`,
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
