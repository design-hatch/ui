// 消息分成哪几类、各有几条，不依赖界面，测试直接加载。消息页和铃铛里用的是同一份，数字才对得上

/** 要审批的、提到我的、系统发的，其余是动态，只在“全部”里 */
export type MessageKind = "approval" | "mention" | "system" | "update";
export type MessageTab = "all" | "pending" | "mention" | "system";

type Item = { id: string; kind: MessageKind; unread?: boolean; decided?: unknown };

const isPending = ({ kind, decided }: Item) => kind === "approval" && !decided;

export const unreadCount = (items: readonly Item[]) => items.filter(({ unread }) => unread).length;

/** 标签后面的数字。全部和提到我的数未读，待处理数还没处理的，看过也算；没有就不写 */
export function countsOf(items: readonly Item[]): Partial<Record<MessageTab, number>> {
  const some = (count: number) => count || undefined;
  return {
    all: some(unreadCount(items)),
    pending: some(items.filter(isPending).length),
    mention: some(unreadCount(items.filter(({ kind }) => kind === "mention"))),
  };
}

/** 一个标签里有哪些。handled 是刚在这个标签里处理完的，先留着让人看到结果，换个标签再回来才拿掉 */
export const inTab = <Row extends Item>(
  items: readonly Row[],
  tab: MessageTab,
  handled: ReadonlySet<string> = new Set(),
): readonly Row[] =>
  items.filter((item) => {
    if (tab === "all") return true;
    if (tab === "pending") return isPending(item) || handled.has(item.id);
    return item.kind === tab;
  });
