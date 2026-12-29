import { useMemo, useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { filterMails, type Mail, type MailFilter } from "./mails";
import type { Store } from "./store";
import { useKept } from "./use-kept";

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
  onUnreadChange,
  onArchive,
  onRemove,
}: MailRequests & { store: Store<readonly Mail[]>; selected?: string; query: string }) {
  const mails = useSyncExternalStore(store.subscribe, store.get, store.get);
  const [filter, setFilter] = useKept<MailFilter>("filter", "all");
  const [selected, setSelected] = useKept("selected", firstSelected);
  const shown = useMemo(() => filterMails(mails, filter, query), [mails, filter, query]);

  const take = ({ id }: Mail) => store.set(store.get().filter((one) => one.id !== id));
  const mark = (mail: Mail, unread: boolean) =>
    store.set(store.get().map((one) => (one.id === mail.id ? { ...one, unread } : one)));
  const setUnread = async (mail: Mail, unread: boolean) => {
    mark(mail, unread);
    const reason = await attempt(() => onUnreadChange(mail, unread));
    if (!reason) return;
    mark(mail, !unread);
    toast.error(`没有标为${unread ? "未读" : "已读"}：${reason}`);
  };

  return {
    mails,
    shown,
    filter,
    setFilter,
    /** 选中的是哪一封。刚归档的还写着它，列表才知道该选上旁边的 */
    selected,
    /** 右边显示的那一封。被筛选、搜索去掉了也接着显示 */
    mail: mails.find(({ id }) => id === selected),
    select(id: string) {
      setSelected(id);
      const mail = store.get().find((one) => one.id === id);
      if (mail?.unread) void setUnread(mail, false);
    },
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
