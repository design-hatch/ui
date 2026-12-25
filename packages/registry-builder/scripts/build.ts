// 生成 r/<端>/*.json，供 shadcn 命令把组件源码装进项目。
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildItems, loadRegistries, root } from "../src/items.ts";

for (const registry of await loadRegistries()) {
  const out = resolve(root, "r", registry.name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const items = buildItems(registry);
  for (const item of items)
    writeFileSync(resolve(out, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n");
  console.log(`已生成 r/${registry.name}：${items.map((item) => item.name).join("、")}`);
}
