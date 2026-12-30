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

/** 装进项目的源码这样引用部件 */
const installedPath = (id: string) => /^@\/components\/ui\/(.+)$/.exec(id)?.[1];

/**
 * 从源码的 import 里读出它依赖的部件和包，不用手写。引用了没登记的包会报错。
 * localName 认出引用的是哪个部件，不是部件返回 undefined
 */
export function readImports(
  source: string,
  allowed: ReadonlySet<string>,
  localName: (id: string) => string | undefined = installedPath,
): Imports {
  const local = new Set<string>();
  const packages = new Set<string>();
  for (const [, id = ""] of source.matchAll(/from "([^"]+)"/g)) {
    const name = localName(id);
    if (name) local.add(name);
    else if (allowed.has(packageName(id))) packages.add(packageName(id));
    else throw new Error(`用了没有登记的依赖：${id}`);
  }
  return { local: [...local].sort(), packages: [...packages].sort() };
}
