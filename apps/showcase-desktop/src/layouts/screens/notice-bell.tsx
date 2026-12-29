import type { ReactElement } from "react";
import { NOTICES, noticeScreen } from "../../samples/chat-notices";
import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import type { Notice } from "../notices";
import { NotificationCenter } from "../notification-center";
import { createStore } from "../store";
import { useNotices } from "../use-notices";
import { notYet } from "./in-window";
import { useGo } from "./use-go";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** 偏好设置打开时看哪一类 */
    preference?: string;
  }
}

/** 每个窗口是同一份：在这里看过了，别的屏的铃铛上也没有红点了 */
const store = createStore<readonly Notice[]>(NOTICES);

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
        const screen = noticeScreen(about);
        if (screen) go(screen);
        else notYet();
      }}
      onUnreadChange={(list, unread) => void setUnread(list, unread)}
      onRemove={(list) => void remove(list)}
      onSettings={() => go("偏好设置_常规", { preference: "notifications" })}
    />
  );
}
