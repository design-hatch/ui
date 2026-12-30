// 按 design/ 里导出的变量生成各端的主题，写到 dist/。
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseTokens } from "../src/schema.ts";
import { buildTheme, THEMES } from "../src/theme.ts";

const dir = resolve(import.meta.dirname, "..");
mkdirSync(resolve(dir, "dist"), { recursive: true });
for (const { file, platform, prefix, source } of THEMES) {
  const tokens = parseTokens(readFileSync(resolve(dir, "../../design", source), "utf8"));
  writeFileSync(resolve(dir, `dist/${file}.css`), buildTheme(tokens, platform, prefix));
}
console.log(`已生成 ${THEMES.map(({ file }) => `${file}.css`).join("、")}`);
