import { type ReactElement, useLayoutEffect } from "react";
import { NOTICES, noticeTarget } from "../../samples/chat-notices";
import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import type { Notice } from "../notices";
import { NotificationCenter } from "../notification-center";
import { createStore } from "../store";
import { useKept } from "../use-kept";
import { useNotices } from "../use-notices";
import { notYet } from "./not-here";
import { useGo } from "./use-go";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** 偏好设置打开时看哪一类 */
    preference?: string;
  }
}

/** 每个窗口是同一份，在哪里看过都算。一开始都看过了：设计稿里只有通知中心那一屏有红点 */
const store = createStore<readonly Notice[]>(
  NOTICES.map((notice) => ({ ...notice, unread: false })),
);

/** 通知中心那一屏用：打开时放进没看过的几条，后退回来的不再放 */
export function useNewNotices() {
  const [arrived, setArrived] = useKept("notices-arrived", false);
  // 赶在画出来之前，不会先闪一下没有红点的样子
  useLayoutEffect(() => {
    if (arrived) return;
    store.set(NOTICES);
    setArrived(true);
  }, [arrived, setArrived]);
}

const useSampleNotices = () =>
  useNotices(store, { onUnreadChange: () => fakeRequest(), onRemove: () => fakeRequest() });

/** 铃铛上有没有红点，给外框的 unread */
export const useUnread = () => useSampleNotices().unread;

/** 接上示例数据的通知中心，给外框的 bell：bell={(trigger) => <NoticeBell trigger={trigger} />} */
export function NoticeBell({
  trigger,
  defaultOpen,
}: {
  trigger: ReactElement;
  defaultOpen?: boolean;
}) {
  const go = useGo();
  const { notices, setUnread, remove } = useSampleNotices();
  return (
    <NotificationCenter
      trigger={trigger}
      defaultOpen={defaultOpen}
      notices={notices}
      now={NOW}
      onOpen={({ about }) => {
        const target = noticeTarget(about);
        if (target) go(target.to, target.open);
        else notYet();
      }}
      onUnreadChange={(list, unread) => void setUnread(list, unread)}
      onRemove={(list) => void remove(list)}
      onSettings={() => go("偏好设置_常规", { preference: "notifications" })}
    />
  );
}
