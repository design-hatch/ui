type Searchable = { label: string; keywords?: string; disabled?: boolean };

// 组合框怎么找选项：按文字，或者按 keywords 里的拼音

/** 全角半角、大小写、空格都不计较 */
const plain = (text: string) => text.normalize("NFKC").toLowerCase().replaceAll(/\s+/g, "");

const words = ({ keywords = "" }: Searchable) => keywords.split(/\s+/).filter(Boolean).map(plain);

/** 写的字能不能找到这一项。文字里有就算，拼音要从头对上：写 h 找到杭州，不找到上海 */
export function matchesOption(option: Searchable, text: string): boolean {
  const query = plain(text);
  return (
    plain(option.label).includes(query) || words(option).some((word) => word.startsWith(query))
  );
}

/**
 * 写的字正好是哪一项。写了完整的文字，或者只有一项的拼音正好是它；几项都对得上就不替人选。
 * current 是原来选的，写的就是它的名字时不变：同名的几个里，不会换成另一个
 */
export function exactOption<Item extends Searchable>(
  options: readonly Item[],
  text: string,
  current?: Item | null,
): Item | undefined {
  const query = plain(text);
  if (!query) return undefined;
  if (current && plain(current.label) === query) return current;
  const usable = options.filter(({ disabled }) => !disabled);
  const named = usable.filter(({ label }) => plain(label) === query);
  const hits = named.length > 0 ? named : usable.filter((option) => words(option).includes(query));
  return hits.length === 1 ? hits[0] : undefined;
}

/**
 * 多选改完以后要交出去的值。before 是原来的全部，shown 是其中显示成标签的，next 是改完以后的标签。
 * 没显示的是选项里没有的，例如归档了的，留在原来的位置，不能跟着丢
 */
export function mergeChosen<Value>(
  before: readonly Value[],
  shown: readonly Value[],
  next: readonly Value[],
): Value[] {
  const kept = before.filter((value) => !shown.includes(value) || next.includes(value));
  return [...new Set([...kept, ...next])];
}
