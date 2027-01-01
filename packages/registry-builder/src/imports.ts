export type Imports = {
  /** 引用的同一个库里的文件，写文件名 */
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

/**
 * 从源码的 import 里读出它引用的文件和包。引用了没登记的包会报错。
 * localName 认出引用的是库里哪个文件，不是库里的返回 undefined
 */
export function readImports(
  source: string,
  allowed: ReadonlySet<string>,
  localName: (id: string) => string | undefined,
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
