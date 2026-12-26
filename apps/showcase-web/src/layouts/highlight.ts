export type Piece = { text: string; hit: boolean };

/** 把一句话按命中的词切开，命中的标出来。不分大小写；几个词重叠时，先认长的 */
export function splitHits(text: string, terms: readonly string[]): Piece[] {
  const words = terms
    .map((term) => term.trim())
    .filter(Boolean)
    .toSorted((one, other) => other.length - one.length)
    // 搜的词里可能有括号、加号，不能当成正则的写法
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return [{ text, hit: false }];
  return text
    .split(new RegExp(`(${words.join("|")})`, "gi"))
    .map((piece, index) => ({ text: piece, hit: index % 2 === 1 }))
    .filter((piece) => piece.text !== "");
}
