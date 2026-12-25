// 在本机提供 r/ 目录，用来在发布前试装。只监听本机。
import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { root } from "../src/items.ts";

const dir = resolve(root, "r");
const port = Number(process.env.PORT ?? 4873);
createServer(async (request, response) => {
  const file = /^\/r\/([a-z-]+\/[a-z-]+\.json)$/.exec(request.url ?? "")?.[1];
  try {
    if (file === undefined) throw new Error("not found");
    const body = await readFile(resolve(dir, file));
    response.writeHead(200, { "content-type": "application/json; charset=utf-8" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => {
  for (const entry of readdirSync(dir, { withFileTypes: true }))
    if (entry.isDirectory()) console.log(`http://localhost:${port}/r/${entry.name}/{name}.json`);
});
