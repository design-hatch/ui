import { useRouterState } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { REPLIES, SELECTED_CONVERSATION } from "../../samples/chat-conversations";
import { fakeRequest } from "../../samples/fake-request";
import { NOW } from "../../samples/now";
import { ME, PEOPLE } from "../../samples/people";
import { ChatPage, type ChatPageHandle } from "../chat-page";
import type { Conversation } from "../chat";
import { type Draft, useChat } from "../use-chat";
import { useKept } from "../use-kept";
import { InWindow, notYet } from "./in-window";
import { mainGroupsWith } from "./main-groups";
import { useCameAgain, useGo } from "./use-go";

const GROUPS = mainGroupsWith({ key: "chat", label: "消息", icon: MessageCircle });
/** 输入栏高 96，加上窗口下边的 12 和中间的 12 */
const ABOVE_INPUT = 120;

const watchNetwork = (listener: () => void) => {
  addEventListener("online", listener);
  addEventListener("offline", listener);
  return () => {
    removeEventListener("online", listener);
    removeEventListener("offline", listener);
  };
};
const useNetwork = () =>
  useSyncExternalStore(
    watchNetwork,
    () => navigator.onLine,
    () => true,
  );

/** 聊天和它的窗口，用示例数据。在开发者工具里切到离线，就是“连接中断” */
export function ChatWindow({
  conversations,
  drafts,
  disconnected = false,
}: {
  conversations: readonly Conversation[];
  drafts?: Readonly<Record<string, Draft>>;
  /** 打开时就断着，点“重新连接”才连上 */
  disconnected?: boolean;
}) {
  const go = useGo();
  const asked = useRouterState({ select: ({ location }) => location.state.conversation });
  const page = useRef<ChatPageHandle>(null);
  useCameAgain(({ conversation }) => conversation && page.current?.open(conversation));
  const network = useNetwork();
  const [down, setDown] = useKept("down", disconnected);
  const [connecting, setConnecting] = useState(false);
  const [query, setQuery] = useKept("query", "");
  const [typing, setTyping] = useState<{ conversation: string; who: string }>();
  const replies = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const { current: running } = timers;
    return () => {
      for (const timer of running) clearTimeout(timer);
      running.clear();
    };
  }, []);
  const later = (run: () => void, wait: number) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      run();
    }, wait);
    timers.current.add(timer);
  };

  /** 假装对方看到了，写一会儿，回一句 */
  const answer = (id: string) => {
    const one = chat.conversations.find((conversation) => conversation.id === id);
    const who = one?.members?.find((name) => name !== ME.name) ?? one?.name;
    if (!who) return;
    later(() => setTyping({ conversation: id, who }), 1200);
    later(() => {
      setTyping(undefined);
      chat.receive(id, {
        id: crypto.randomUUID(),
        who,
        at: NOW,
        text: REPLIES[replies.current++ % REPLIES.length],
      });
    }, 3200);
  };

  const chat = useChat({
    conversations,
    selected: asked ?? SELECTED_CONVERSATION,
    drafts,
    online: network && !down,
    me: ME.name,
    now: NOW,
    onSend: async (id) => {
      const reason = await fakeRequest();
      if (!reason) answer(id);
      return reason;
    },
    onRemoveMessage: () => fakeRequest(),
    onRemoveConversation: () => fakeRequest(),
  });

  return (
    <InWindow
      rail
      threeColumns
      groups={GROUPS}
      current="chat"
      toastBottom={ABOVE_INPUT}
      search={{ value: query, onValueChange: setQuery }}
    >
      <ChatPage
        handle={page}
        chat={chat}
        query={query}
        onClearQuery={() => setQuery("")}
        contacts={PEOPLE.filter((name) => name !== ME.name)}
        typing={typing}
        connecting={connecting}
        onReconnect={async () => {
          setConnecting(true);
          const reason = await fakeRequest(1500);
          setConnecting(false);
          if (!reason) setDown(false);
        }}
        onOpen={({ file }) => (file ? go("内容_详情") : notYet())}
        onForward={notYet}
        onCall={notYet}
      />
    </InWindow>
  );
}
