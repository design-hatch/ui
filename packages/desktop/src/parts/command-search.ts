type Searchable = { label: string; description?: string; keywords?: string; disabled?: boolean };

// 命令面板怎么找：名称、说明里有的，或者拼音对得上的

/** 全角半角、大小写不计较 */
const plain = (text = "") => text.normalize("NFKC").toLowerCase();
const words = (text?: string) => plain(text).split(/\s+/).filter(Boolean);

/** 空格隔开的几个词都要对上，写在名称、说明里哪一处都行。拼音要从头对：写 h 找到“会议”，不找到“项目计划” */
export function matchesCommand(
  { label, description, keywords }: Searchable,
  query: string,
): boolean {
  const text = `${plain(label)} ${plain(description)}`;
  const spelled = words(keywords);
  return words(query).every(
    (word) => text.includes(word) || spelled.some((one) => one.startsWith(word)),
  );
}

/** 每一组里留下找得到的，一项都没有的组不要。没写字时原样返回 */
export function searchCommands<Group extends { items: readonly Searchable[] }>(
  groups: readonly Group[],
  query: string,
): Group[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => matchesCommand(item, query)),
    }))
    .filter(({ items }) => items.length > 0);
}

/** 做不了的排到最后：一组里放在后面，整组都做不了的组也放在后面。第一条能执行，打开就能按回车 */
export function sinkDisabled<Group extends { items: readonly Searchable[] }>(
  groups: readonly Group[],
): Group[] {
  const last = <Item>(list: readonly Item[], off: (one: Item) => boolean) => [
    ...list.filter((one) => !off(one)),
    ...list.filter(off),
  ];
  return last(
    groups.map((group) => ({ ...group, items: last(group.items, (item) => !!item.disabled) })),
    ({ items }) => items.every((item) => item.disabled),
  );
}
