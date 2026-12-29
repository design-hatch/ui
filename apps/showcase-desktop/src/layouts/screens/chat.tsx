import type { Screens } from "../names";
import { InboxWindow } from "./inbox-window";
import { NoticeBell, useUnread } from "./notice-bell";
import { useOpening } from "./use-opening";

function Notifications() {
  const unread = useUnread();
  const opening = useOpening();
  return (
    <InboxWindow
      frame={{ unread, bell: (trigger) => <NoticeBell trigger={trigger} defaultOpen={opening} /> }}
    />
  );
}

export default {
  会话_通知中心: Notifications,
} satisfies Screens;
