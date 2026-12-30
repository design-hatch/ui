// 按 design/foundations/tokens.json 生成各端的主题，写到 dist/。
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseTokens } from "../src/schema.ts";
import { buildTheme, PLATFORMS } from "../src/theme.ts";

const dir = resolve(import.meta.dirname, "..");
const tokens = parseTokens(
  readFileSync(resolve(dir, "../../design/foundations/tokens.json"), "utf8"),
);
mkdirSync(resolve(dir, "dist"), { recursive: true });
for (const platform of PLATFORMS) {
  writeFileSync(resolve(dir, `dist/${platform}.css`), buildTheme(tokens, platform));
}
const files = PLATFORMS.map((platform) => `${platform}.css`).join("、");
console.log(`已生成 ${files}（${Object.keys(tokens).length} 个变量）`);
