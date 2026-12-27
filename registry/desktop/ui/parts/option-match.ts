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

/** 写的字正好是哪一项。写了完整的文字，或者只有一项的拼音正好是它；几项都对得上就不替人选 */
export function exactOption<Item extends Searchable>(
  options: readonly Item[],
  text: string,
): Item | undefined {
  const query = plain(text);
  if (!query) return undefined;
  const usable = options.filter(({ disabled }) => !disabled);
  const named = usable.find(({ label }) => plain(label) === query);
  if (named) return named;
  const [first, second] = usable.filter((option) => words(option).includes(query));
  return second ? undefined : first;
}
