import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { filterMails, type Mail, type MailFilter } from "./mails";
import type { Store } from "./store";
import { useKept } from "./use-kept";
import { useStay } from "./use-stay";

export type MailRequests = {
  onUnreadChange: Request<[mail: Mail, unread: boolean]>;
  onArchive: Request<[mail: Mail]>;
  onRemove: Request<[mail: Mail]>;
};

/** 邮件、筛选和选中的那一封。已读、归档先显示改好的样子，没做成再退回去 */
export function useMails({
  store,
  selected: firstSelected,
  query,
  visible,
  onUnreadChange,
  onArchive,
  onRemove,
}: MailRequests & {
  store: Store<readonly Mail[]>;
  selected?: string;
  query: string;
  /** 选中的那一封正看得见。窗口窄、只看列表时不算，不会标成看过 */
  visible: boolean;
}) {
  const mails = useSyncExternalStore(store.subscribe, store.get, store.get);
  const [filter, setFilter] = useKept<MailFilter>("filter", "all");
  const [selected, setSelected] = useKept("selected", firstSelected);
  const stay = useStay();
  const shown = useMemo(
    () => filterMails(mails, filter, query, stay.ids),
    [mails, filter, query, stay.ids],
  );
  const latest = useRef({ shown, selected, visible });
  useEffect(() => {
    latest.current = { shown, selected, visible };
  });

  /** 拿走一封。正看着它时换到旁边的一封：窗口窄的时候没有列表，不会自己选上 */
  const take = ({ id }: Mail) => {
    const { shown, selected, visible } = latest.current;
    if (selected === id) {
      const index = shown.findIndex((one) => one.id === id);
      const next = index < 0 ? undefined : (shown[index + 1] ?? shown[index - 1]);
      setSelected(next?.id);
      if (next && visible) read(next.id);
    }
    store.set(store.get().filter((one) => one.id !== id));
  };
  const mark = (mail: Mail, unread: boolean) =>
    store.set(store.get().map((one) => (one.id === mail.id ? { ...one, unread } : one)));
  const setUnread = async (mail: Mail, unread: boolean) => {
    stay.add(mail.id);
    mark(mail, unread);
    const reason = await attempt(() => onUnreadChange(mail, unread));
    if (!reason) return;
    mark(mail, !unread);
    toast.error(`没有标为${unread ? "未读" : "已读"}：${reason}`);
  };

  const read = (id: string) => {
    const mail = store.get().find((one) => one.id === id);
    if (mail?.unread) void setUnread(mail, false);
  };
  // 打开时、从列表回到详情时，看见的那一封就算看过
  useEffect(() => {
    if (visible && selected) read(selected);
  }, [visible]);

  return {
    mails,
    shown,
    filter,
    setFilter(next: MailFilter) {
      stay.clear();
      setFilter(next);
    },
    /** 选中的是哪一封。刚归档的还写着它，列表才知道该选上旁边的 */
    selected,
    /** 右边显示的那一封。被筛选、搜索去掉了也接着显示 */
    mail: mails.find(({ id }) => id === selected),
    select(id: string) {
      setSelected(id);
      if (visible) read(id);
    },
    /** 看过了。已经选中的再点一次，选中的没变，不会调 select */
    read,
    setUnread,
    async archive(mail: Mail) {
      take(mail);
      toast.success(`已归档“${mail.subject}”`);
      const reason = await attempt(() => onArchive(mail));
      if (!reason) return;
      store.set([...store.get(), mail]);
      toast.error(`没有归档“${mail.subject}”：${reason}`);
    },
    /** 没删成时返回原因 */
    async remove(mail: Mail) {
      const reason = await attempt(() => onRemove(mail));
      if (reason) return reason;
      take(mail);
      toast.success(`已删除“${mail.subject}”`);
      return undefined;
    },
  };
}
