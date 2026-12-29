import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { type ChatMessage, type Conversation, sortConversations } from "./chat";
import { createStore, type Store } from "./store";
import { useKept } from "./use-kept";

/** 断线多久还没连上，就不再等，标成没发出去 */
const GIVE_UP = 60_000;

/** 还没发的：写到一半的字、加上的文件、正在回复哪一条。每个会话各记各的 */
export type Draft = {
  text: string;
  files: readonly DraftFile[];
  replyTo?: string;
};
export type DraftFile = { key: string; name: string; bytes: number; image?: string };
const EMPTY: Draft = { text: "", files: [] };

export type ChatRequests = {
  /** 发一条。没发出去时返回原因 */
  onSend: Request<[conversation: string, message: ChatMessage]>;
  onRemoveMessage: Request<[conversation: string, message: string]>;
  onRemoveConversation: Request<[conversation: string]>;
};

/** 离开这一屏以后还在：正在发的接着发，回来看得到结果，也不会重复发 */
type Session = { store: Store<readonly Conversation[]>; online: boolean; running: boolean };

/**
 * 会话、草稿和怎么发。发出去的先进列表，再一条一条按顺序发；断线时排着队，连上自动发，
 * 太久没连上的标成没发出去，由人点图标重试。
 * 写在页面外面，来了新消息用 receive 放进来
 */
export function useChat({
  conversations: first,
  selected: firstSelected,
  drafts: firstDrafts = {},
  online,
  me,
  now,
  onSend,
  onRemoveMessage,
  onRemoveConversation,
}: ChatRequests & {
  /** 开始时有哪些 */
  conversations: readonly Conversation[];
  selected?: string;
  drafts?: Readonly<Record<string, Draft>>;
  /** 现在连着没有 */
  online: boolean;
  /** 自己叫什么 */
  me: string;
  now: string;
}) {
  const [session] = useKept<Session>("chat", () => ({
    store: createStore(first),
    online,
    running: false,
  }));
  const { store } = session;
  const all = useSyncExternalStore(store.subscribe, store.get, store.get);
  const conversations = useMemo(() => sortConversations(all), [all]);
  const [selected, setSelected] = useKept("selected", firstSelected);
  const [drafts, setDrafts] = useKept("drafts", firstDrafts);
  const conversation = conversations.find(({ id }) => id === selected);

  const latest = useRef({ onSend, selected });
  useEffect(() => {
    latest.current = { onSend, selected };
  });

  const change = (id: string, next: (one: Conversation) => Conversation) =>
    store.set(store.get().map((one) => (one.id === id ? next(one) : one)));
  const patch = (id: string, message: string, next: Partial<ChatMessage>) =>
    change(id, (one) => ({
      ...one,
      messages: one.messages.map((old) => (old.id === message ? { ...old, ...next } : old)),
    }));

  /** 排着队的一条一条发，先写的先到 */
  const flush = async () => {
    if (session.running) return;
    session.running = true;
    try {
      while (session.online) {
        const from = store.get().find(({ messages }) => messages.some(isQueued));
        const message = from?.messages.find(isQueued);
        if (!from || !message) break;
        const reason = await attempt(() => latest.current.onSend(from.id, message));
        if (!reason) patch(from.id, message.id, { state: undefined, reason: undefined });
        // 是断线了才没发出去的，留着排队，连上再发
        else if (session.online) patch(from.id, message.id, { state: "failed", reason });
      }
    } finally {
      session.running = false;
    }
  };

  const queued = all.flatMap(({ id, messages }) =>
    messages.filter(isQueued).map((message) => `${id}\n${message.id}`),
  );
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    session.online = online;
    if (online) void flush();
  }, [online]);
  useEffect(() => {
    const { current: running } = timers;
    for (const [key, timer] of running)
      if (online || !queued.includes(key)) {
        clearTimeout(timer);
        running.delete(key);
      }
    if (online) return;
    for (const key of queued) {
      if (running.has(key)) continue;
      const [id = "", message = ""] = key.split("\n");
      running.set(
        key,
        setTimeout(() => patch(id, message, { state: "failed", reason: "一直没有连上" }), GIVE_UP),
      );
    }
  }, [online, queued.join()]);
  useEffect(() => {
    const { current: running } = timers;
    return () => {
      for (const timer of running.values()) clearTimeout(timer);
      running.clear();
    };
  }, []);

  return {
    me,
    now,
    online,
    conversations,
    /** 选中的是哪个。刚删掉的还写着它，列表才知道该选上旁边的 */
    selected,
    conversation,
    /** 换一个会话，看到了就算看过 */
    select(id: string) {
      setSelected(id);
      change(id, (one) => (one.unread ? { ...one, unread: false } : one));
    },
    setUnread: (id: string, unread: boolean) => change(id, (one) => ({ ...one, unread })),
    /** 和这个人聊：有就打开，没有就新开一个 */
    start(name: string) {
      const old = store.get().find((one) => !one.members && one.name === name);
      const id = old?.id ?? crypto.randomUUID();
      if (!old) store.set([{ id, name, messages: [] }, ...store.get()]);
      setSelected(id);
    },

    draftOf: (id: string): Draft => drafts[id] ?? EMPTY,
    setDraft: (id: string, next: Partial<Draft>) =>
      setDrafts((before) => ({ ...before, [id]: { ...(before[id] ?? EMPTY), ...next } })),
    /** 文件一个一条，排在文字前面 */
    send(id: string, text: string) {
      const { files, replyTo } = drafts[id] ?? EMPTY;
      const base = { who: me, mine: true, at: now, state: "sending" } as const;
      const messages: ChatMessage[] = files.map(({ name, bytes, image }) => ({
        ...base,
        id: crypto.randomUUID(),
        ...(image ? { image: { src: image, alt: name } } : { file: { name, bytes } }),
      }));
      if (text) messages.push({ ...base, id: crypto.randomUUID(), text, replyTo });
      setDrafts((before) => ({ ...before, [id]: EMPTY }));
      change(id, (one) => ({ ...one, messages: [...one.messages, ...messages] }));
      void flush();
    },
    retry(id: string, message: string) {
      patch(id, message, { state: "sending", reason: undefined });
      void flush();
    },
    /** 来了新消息 */
    receive(id: string, message: ChatMessage) {
      change(id, (one) => ({
        ...one,
        unread: one.unread || latest.current.selected !== id,
        messages: [
          // 对方回了，前面的就都看过了
          ...one.messages.map((old) => (old.mine && !old.state ? { ...old, read: true } : old)),
          message,
        ],
      }));
    },

    /** 没删成时返回原因 */
    async removeMessage(id: string, message: ChatMessage) {
      // 没发出去的只在这台电脑上
      const reason = message.state
        ? undefined
        : await attempt(() => onRemoveMessage(id, message.id));
      if (!reason)
        change(id, (one) => ({
          ...one,
          messages: one.messages.filter((old) => old.id !== message.id),
        }));
      return reason;
    },
    async removeConversation({ id, name }: Conversation) {
      const reason = await attempt(() => onRemoveConversation(id));
      if (reason) return reason;
      store.set(store.get().filter((one) => one.id !== id));
      toast.success(`已删除和“${name}”的对话`);
      return undefined;
    },
  };
}

export type Chat = ReturnType<typeof useChat>;

const isQueued = ({ state }: ChatMessage) => state === "sending";
