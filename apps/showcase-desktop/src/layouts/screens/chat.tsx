import { CONVERSATIONS, CONVERSATIONS_OFFLINE, DRAFTS } from "../../samples/chat-conversations";
import type { Screens } from "../names";
import { ChatWindow } from "./chat-window";
import { InboxWindow } from "./inbox-window";
import { NoticeBell, useNewNotices, useUnread } from "./notice-bell";
import { useOpening } from "./use-opening";

function Notifications() {
  useNewNotices();
  const unread = useUnread();
  const opening = useOpening();
  return (
    <InboxWindow
      frame={{ unread, bell: (trigger) => <NoticeBell trigger={trigger} defaultOpen={opening} /> }}
    />
  );
}

export default {
  会话_聊天: () => <ChatWindow conversations={CONVERSATIONS} drafts={DRAFTS} />,
  会话_连接中断: () => <ChatWindow conversations={CONVERSATIONS_OFFLINE} disconnected />,
  会话_通知中心: Notifications,
} satisfies Screens;
