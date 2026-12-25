/** 从源码的 import 里读出它依赖的部件，不用手写。引用了没登记的包会报错 */
export function readImports(source: string, peers: ReadonlySet<string>): string[] {
  const found = [...source.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
  const local: string[] = [];
  for (const id of new Set(found)) {
    if (id === undefined) continue;
    const name = /^@\/components\/ui\/(.+)$/.exec(id)?.[1];
    if (name) local.push(name);
    else if (!peers.has(id)) throw new Error(`用了没有登记的依赖：${id}`);
  }
  return local.sort();
}
