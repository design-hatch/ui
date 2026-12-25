// 在本机提供 r/ 目录，用来在发布前试装。只监听本机。
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../r");
const port = Number(process.env.PORT ?? 4873);
createServer(async (request, response) => {
  const match = /^\/r\/([a-z-]+\/[a-z-]+\.json)$/.exec(request.url ?? "");
  try {
    if (!match) throw new Error("not found");
    const body = await readFile(resolve(root, match[1]));
    response.writeHead(200, { "content-type": "application/json; charset=utf-8" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}/r/mobile/{name}.json`));
