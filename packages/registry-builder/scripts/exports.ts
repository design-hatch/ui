// 重写各个包 package.json 里的 exports：组件库按 catalog.ts 和 common/，基础库按 src/ 的目录。
// 加、删、挪对外的文件以后运行。
import { readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { baseExports } from "../src/base.ts";
import { BASES } from "../src/boundaries.ts";
import { root } from "../src/items.ts";
import { libraryExports, loadLibraries } from "../src/libraries.ts";

function write(dir: string, manifest: object, exports: Record<string, string>) {
  const file = resolve(dir, "package.json");
  writeFileSync(file, JSON.stringify({ ...manifest, exports }, null, 2) + "\n");
  console.log(`已更新 ${relative(root, file)} 的 exports`);
}

for (const { dir } of BASES) {
  const base = resolve(root, dir);
  write(base, JSON.parse(readFileSync(resolve(base, "package.json"), "utf8")), baseExports(base));
}
for (const library of await loadLibraries())
  write(library.dir, library.manifest, libraryExports(library));
