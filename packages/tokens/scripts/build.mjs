import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildTheme } from "./theme.mjs";

const dir = resolve(import.meta.dirname, "..");
const { tokens } = JSON.parse(readFileSync(resolve(dir, "tokens.json"), "utf8"));
mkdirSync(resolve(dir, "dist"), { recursive: true });
for (const platform of ["native", "web"]) {
  writeFileSync(resolve(dir, `dist/${platform}.css`), buildTheme(tokens, platform));
}
console.log(`已生成 native.css、web.css（${Object.keys(tokens).length} 个变量）`);
