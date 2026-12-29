import { useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import type { Notice } from "./notices";
import type { Store } from "./store";

export type NoticeRequests = {
  /** 标为已读、未读 */
  onUnreadChange: Request<[ids: readonly string[], unread: boolean]>;
  onRemove: Request<[ids: readonly string[]]>;
};

/** 通知和怎么改。几个窗口用同一个 store：先显示改好的样子，没做成就退回去，说明原因 */
export function useNotices(
  store: Store<readonly Notice[]>,
  { onUnreadChange, onRemove }: NoticeRequests,
) {
  const notices = useSyncExternalStore(store.subscribe, store.get, store.get);
  const mark = (ids: ReadonlySet<string>, unread: boolean) =>
    store.set(store.get().map((one) => (ids.has(one.id) ? { ...one, unread } : one)));

  return {
    notices,
    unread: notices.some((one) => one.unread),
    async setUnread(list: readonly Notice[], unread: boolean) {
      // 只记真的变了的，退回去时不动本来就这样的
      const ids = new Set(list.filter((one) => one.unread !== unread).map(({ id }) => id));
      if (!ids.size) return;
      mark(ids, unread);
      const reason = await attempt(() => onUnreadChange([...ids], unread));
      if (!reason) return;
      mark(ids, !unread);
      toast.error(`没有标为${unread ? "未读" : "已读"}：${reason}`);
    },
    async remove(list: readonly Notice[]) {
      const ids = new Set(list.map(({ id }) => id));
      store.set(store.get().filter(({ id }) => !ids.has(id)));
      const reason = await attempt(() => onRemove([...ids]));
      if (!reason) return;
      store.set([...store.get(), ...list]);
      toast.error(`没有删除通知：${reason}`);
    },
  };
}
