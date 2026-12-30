// tokens.json 的结构：design/foundations/ 里从 foundations.pen 导出的变量。
export type TokenValue = string | number;

/** 分浅色、深色的变量 */
export type ThemedValue = { light: TokenValue; dark: TokenValue };

export type Token = { type: string; value: TokenValue | ThemedValue };

export type Tokens = Record<string, Token>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isValue = (value: unknown): value is TokenValue =>
  typeof value === "string" || typeof value === "number";

/** 读入 tokens.json 的内容。这个文件由 Pencil 里的脚本导出，格式不对就在这里报出来 */
export function parseTokens(json: string): Tokens {
  const file: unknown = JSON.parse(json);
  if (!isRecord(file) || !isRecord(file.tokens)) throw new Error("tokens.json 里没有 tokens");
  for (const [name, token] of Object.entries(file.tokens)) {
    const value = isRecord(token) ? token.value : undefined;
    const valid = isRecord(value) ? isValue(value.light) && isValue(value.dark) : isValue(value);
    if (!isRecord(token) || typeof token.type !== "string" || !valid)
      throw new Error(`变量的格式不对：${name}`);
  }
  return file.tokens as Tokens;
}
