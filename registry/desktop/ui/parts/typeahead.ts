export type Typed = { text: string; at: number };

// 直接打字跳到对应的一项，中文名按拼音首字母。不依赖界面，测试直接加载这个文件

/** 停这么久再打，就是重新找，单位毫秒 */
const PAUSE = 600;

/** 正在连着打的几个字，和上一个是什么时候按的 */
export const NOTHING_TYPED: Typed = { text: "", at: 0 };

export const isTyping = (typed: Typed, now: number): boolean =>
  typed.text !== "" && now - typed.at < PAUSE;

export const typeLetter = (typed: Typed, letter: string, now: number): Typed => ({
  text: (isTyping(typed, now) ? typed.text : "") + letter.toLowerCase(),
  at: now,
});

// 每个声母在拼音顺序里最靠前的一个字，两个之间的都读前一个的声母。用浏览器自带的拼音顺序比，不用带一张大表
const EDGES = [..."吖八嚓咑妸发旮哈丌咔垃呣拏喔妑七呥仨他屲夕丫帀"];
const LETTERS = "abcdefghjklmnopqrstwxyz";
const pinyin = new Intl.Collator("zh-Hans-CN-u-co-pinyin", { sensitivity: "base" });
const letters = new Map<string, string>();

/** 一个汉字的拼音首字母，别的字照旧 */
function letterOf(char: string): string {
  let letter = letters.get(char);
  if (letter === undefined) {
    const at = /\p{Script=Han}/u.test(char)
      ? EDGES.findLastIndex((edge) => pinyin.compare(char, edge) >= 0)
      : -1;
    letter = LETTERS[at] ?? char.toLowerCase();
    letters.set(char, letter);
  }
  return letter;
}

/** 名称里每个汉字换成拼音首字母：“会议记录 2.md”是“hyjl 2.md”。多音字按最常见的读音 */
export const initials = (label: string): string => [...label].map(letterOf).join("");

/** 名称是不是以打的字开头，原文、拼音首字母都算 */
function starts(label: string, text: string): boolean {
  if (label.toLowerCase().startsWith(text)) return true;
  // 只换用得到的几个字，几千个名称也不会卡
  let at = 0;
  for (const char of label) {
    if (at >= text.length) break;
    const letter = letterOf(char);
    if (!text.startsWith(letter, at)) return false;
    at += letter.length;
  }
  return text !== "" && at >= text.length;
}

/**
 * 从现在这一项往后找，绕一圈回来。一直按同一个字母时，在同一个字母开头的几项里轮流。
 * 找不到是 -1。不能停的一项，名称传空的
 */
export function findTyped(labels: readonly string[], text: string, from: number): number {
  const look = (wanted: string, first: number) => {
    for (let turn = 0; turn < labels.length; turn++) {
      const at = (first + turn) % labels.length;
      if (starts(labels[at] ?? "", wanted)) return at;
    }
    return -1;
  };
  // 刚打第一个字要离开这一项，接着打的时候先看这一项还对不对得上
  const found = look(text, text.length === 1 ? from + 1 : Math.max(from, 0));
  if (found >= 0) return found;
  const same = text.length > 1 && [...text].every((letter) => letter === text[0]);
  return same ? look(text[0] ?? "", from + 1) : -1;
}
