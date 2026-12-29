import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { type ChatMessage, type Conversation, sortConversations } from "./chat";
import { createStore, type Store } from "./store";
import { useKept } from "./use-kept";

/** 断线多久还没连上、接口多久没有回应，就不再等，标成没发出去 */
const GIVE_UP = 60_000;

/** 还没发的：写到一半的字、加上的文件、正在回复哪一条。每个会话各记各的 */
export type Draft = {
  text: string;
  files: readonly DraftFile[];
  replyTo?: string;
};
export type DraftFile = {
  key: string;
  name: string;
  bytes: number;
  /** 图片在本机的预览地址 */
  image?: string;
  /** 选的那个文件，发送时交给接口 */
  file: File;
};
/** 等得太久，和接口给的原因区分开 */
const SLOW = Symbol("slow");
const EMPTY: Draft = { text: "", files: [] };

export type ChatRequests = {
  /**
   * 发一条，文件和图片在 message.upload 里。没发出去时返回原因。
   * 太久没有回应会当成没发出去，人再点重试时 id 还是同一个，接口按它去掉重复的
   */
  onSend: Request<[conversation: string, message: ChatMessage]>;
  onRemoveMessage: Request<[conversation: string, message: string]>;
  onRemoveConversation: Request<[conversation: string]>;
};

/** 离开这一屏以后还在：正在发的接着发，回来看得到结果，也不会重复发 */
type Session = {
  store: Store<readonly Conversation[]>;
  online: boolean;
  /** 选中的会话正看得见，来了新消息不算没看过 */
  watching: boolean;
  /** 每个会话正在发哪一条，按会话的 id 记。各排各的，一个卡住不影响别的 */
  running: Map<string, { message: string; done: Promise<void> }>;
};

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
    watching: false,
    running: new Map(),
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

  const find = (id: string, message: string) =>
    store
      .get()
      .find((one) => one.id === id)
      ?.messages.find((one) => one.id === message);
  const sent = (id: string, message: string) =>
    patch(id, message, { state: undefined, reason: undefined, upload: undefined });

  const sendOne = async (id: string, message: ChatMessage) => {
    const result = attempt(() => latest.current.onSend(id, message));
    let timer: ReturnType<typeof setTimeout> | undefined;
    const slow = new Promise<typeof SLOW>((resolve) => {
      timer = setTimeout(() => resolve(SLOW), GIVE_UP);
    });
    const reason = await Promise.race([result, slow]);
    clearTimeout(timer);
    // 说了没发出去，后来又到了：改回来
    if (reason === SLOW) void result.then((late) => late || sent(id, message.id));
    if (!reason) sent(id, message.id);
    // 是断线了才没发出去的，留着排队，连上再发
    else if (session.online && find(id, message.id)?.state)
      patch(id, message.id, { state: "failed", reason: reason === SLOW ? "太久没有回应" : reason });
  };

  /** 一个会话里排着队的一条一条发，先写的先到 */
  const flush = async (id: string) => {
    if (session.running.has(id)) return;
    try {
      while (session.online) {
        const message = store
          .get()
          .find((one) => one.id === id)
          ?.messages.find(isQueued);
        if (!message) break;
        const done = sendOne(id, message);
        session.running.set(id, { message: message.id, done });
        await done;
      }
    } finally {
      session.running.delete(id);
    }
  };

  const read = (id: string) => change(id, (one) => (one.unread ? { ...one, unread: false } : one));

  const queued = all.flatMap(({ id, messages }) =>
    messages.filter(isQueued).map((message) => `${id}\n${message.id}`),
  );
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    session.online = online;
    if (online) for (const { id } of store.get()) void flush(id);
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
    /** 换一个会话，看得见就算看过 */
    select(id: string) {
      setSelected(id);
      if (session.watching) read(id);
    },
    /** 看过了。已经选中的再点一次，选中的没变，不会调 select */
    read,
    /** 选中的会话现在看不看得见，由页面告诉。窗口窄、只看列表时看不见，新消息照样算没看过 */
    watch(visible: boolean) {
      session.watching = visible;
      if (visible && selected) read(selected);
    },
    setUnread: (id: string, unread: boolean) => change(id, (one) => ({ ...one, unread })),
    /** 和这个人聊：有就打开，没有就新开一个 */
    start(name: string) {
      const old = store.get().find((one) => !one.members && one.name === name);
      const id = old?.id ?? crypto.randomUUID();
      if (!old) store.set([{ id, name, messages: [] }, ...store.get()]);
      setSelected(id);
      if (session.watching) read(id);
    },

    draftOf: (id: string): Draft => drafts[id] ?? EMPTY,
    setDraft: (id: string, next: Partial<Draft>) =>
      setDrafts((before) => ({ ...before, [id]: { ...(before[id] ?? EMPTY), ...next } })),
    /** 文件一个一条，排在文字前面 */
    send(id: string, text: string) {
      const { files, replyTo } = drafts[id] ?? EMPTY;
      // 回复到一半，原来那条可能已经删了
      const quoted = replyTo && find(id, replyTo) ? replyTo : undefined;
      const base = { who: me, mine: true, at: now, state: "sending" } as const;
      const messages: ChatMessage[] = files.map(({ name, bytes, image, file }) => ({
        ...base,
        id: crypto.randomUUID(),
        upload: file,
        ...(image ? { image: { src: image, alt: name } } : { file: { name, bytes } }),
      }));
      if (text) messages.push({ ...base, id: crypto.randomUUID(), text, replyTo: quoted });
      // 引用只跟着文字。只发了文件时留着，接着写的那句还是在回复它
      setDrafts((before) => ({ ...before, [id]: text ? EMPTY : { ...EMPTY, replyTo: quoted } }));
      change(id, (one) => ({ ...one, unread: false, messages: [...one.messages, ...messages] }));
      void flush(id);
    },
    retry(id: string, message: string) {
      patch(id, message, { state: "sending", reason: undefined });
      void flush(id);
    },
    /** 来了新消息 */
    receive(id: string, message: ChatMessage) {
      change(id, (one) => ({
        ...one,
        unread: one.unread || !session.watching || latest.current.selected !== id,
        messages: [
          // 对方回了，前面的就都看过了
          ...one.messages.map((old) => (old.mine && !old.state ? { ...old, read: true } : old)),
          message,
        ],
      }));
    },

    /** 没删成时返回原因。问的时候还在发、点确定时可能已经到了，所以看现在的状态，不看问的时候的 */
    async removeMessage(id: string, message: string) {
      const sending = session.running.get(id);
      if (sending?.message === message) await sending.done;
      const now = find(id, message);
      // 没发出去的只在这台电脑上
      const reason =
        now && !now.state ? await attempt(() => onRemoveMessage(id, message)) : undefined;
      if (!reason)
        change(id, (one) => ({
          ...one,
          messages: one.messages.filter((old) => old.id !== message),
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
