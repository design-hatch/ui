const ACCESS_KEY = /^(.*\()([a-z0-9])(\)(?:…|\.{3})?)$/i;

// Windows 菜单的访问键：写在名称最后的括号里，例如“文件(F)”。不依赖界面，测试直接加载这个文件

/** 把名称拆成字母和它前后的字；没有写访问键时是 null */
export function splitAccessKey(text: string) {
  const found = ACCESS_KEY.exec(text.trim());
  if (!found) return null;
  const [, before = "", key = "", after = ""] = found;
  return { before, key, after };
}

/** 名称里的访问键，一律小写；没有写时是空的 */
export const accessKeyOf = (text: string) => splitAccessKey(text)?.key.toLowerCase() ?? "";

/**
 * 按下字母以后轮到哪一项：从现在停着的往后找，找到头再从头来。
 * 只有一项用这个字母时直接执行，几项撞在一起时只停过去，再按就到下一项
 */
export function matchAccessKey(
  keys: readonly string[],
  pressed: string,
  /** 现在停在第几项，没有停时是 -1 */
  current: number,
): { index: number; run: boolean } | null {
  if (!pressed) return null;
  const found = keys.flatMap((key, index) => (key === pressed ? [index] : []));
  const index = found.find((at) => at > current) ?? found[0];
  return index === undefined ? null : { index, run: found.length === 1 };
}
