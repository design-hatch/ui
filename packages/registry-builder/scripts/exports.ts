// 按 catalog.ts 和 common/ 重写各组件库 package.json 里的两份 exports。加、删、挪组件以后运行。
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { libraryExports, loadLibraries } from "../src/libraries.ts";

for (const library of await loadLibraries()) {
  const { exports, publishExports } = libraryExports(library);
  const manifest = {
    ...library.manifest,
    exports,
    publishConfig: { ...library.manifest.publishConfig, exports: publishExports },
  };
  writeFileSync(resolve(library.dir, "package.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`已更新 packages/${library.name}/package.json 的 exports`);
}
