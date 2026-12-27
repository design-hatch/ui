export type Imports = {
  /** 依赖的部件，写在 @/components/ui/ 后面的那一段 */
  local: string[];
  /** 依赖的包 */
  packages: string[];
};

/** 包名，去掉后面的子路径，例如 @base-ui/react/dialog → @base-ui/react */
const packageName = (id: string) =>
  id
    .split("/")
    .slice(0, id.startsWith("@") ? 2 : 1)
    .join("/");

/** 从源码的 import 里读出它依赖的部件和包，不用手写。引用了没登记的包会报错 */
export function readImports(source: string, allowed: ReadonlySet<string>): Imports {
  const local = new Set<string>();
  const packages = new Set<string>();
  for (const [, id = ""] of source.matchAll(/from "([^"]+)"/g)) {
    const name = /^@\/components\/ui\/(.+)$/.exec(id)?.[1];
    if (name) local.add(name);
    else if (allowed.has(packageName(id))) packages.add(packageName(id));
    else throw new Error(`用了没有登记的依赖：${id}`);
  }
  return { local: [...local].sort(), packages: [...packages].sort() };
}
