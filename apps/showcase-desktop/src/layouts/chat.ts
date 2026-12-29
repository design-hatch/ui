import { minutesBetween } from "./when-text.ts";

// 会话里的消息怎么分组、怎么写成一行。不依赖界面，测试直接加载这个文件

export type ChatMessage = {
  id: string;
  who: string;
  /** 自己发的 */
  mine?: boolean;
  /** 说谁做了什么，例如“周八加入了旧书交换”，写在 text 里 */
  system?: boolean;
  /** 2026-12-23 14:30 这样的写法 */
  at: string;
  /** 文字、文件、图片三选一 */
  text?: string;
  file?: { name: string; bytes: number };
  /** 自己发的文件、图片，发给接口的就是它。发出去以后去掉 */
  upload?: File;
  image?: { src: string; alt: string };
  /** 回复的是哪一条，写它的 id */
  replyTo?: string;
  /** 自己发的才有。不写就是发出去了 */
  state?: "sending" | "failed";
  /** 没发出去的原因 */
  reason?: string;
  /** 对方看过了 */
  read?: boolean;
};

export type Conversation = {
  id: string;
  name: string;
  src?: string;
  /** 群里有谁，包括自己。两个人聊的不写 */
  members?: readonly string[];
  messages: readonly ChatMessage[];
  unread?: boolean;
};

/** 写成一行：文字原样，文件和图片写在方括号里 */
export const messageText = ({ text, file, image }: ChatMessage): string =>
  text ?? (file ? `[文件] ${file.name}` : image ? "[图片]" : "");

/** 会话列表里的说明：群里别人发的写上是谁 */
export function previewText({ members, messages }: Conversation): string {
  const last = messages.at(-1);
  if (!last) return "还没有消息";
  const text = messageText(last).replace(/\s+/g, " ");
  return members && !last.mine && !last.system ? `${last.who}：${text}` : text;
}

/** 最近有动静的在前。还没有消息的是刚发起的，放最前面 */
export const sortConversations = (list: readonly Conversation[]): Conversation[] => {
  const lastAt = ({ messages }: Conversation) => messages.at(-1)?.at ?? "9999";
  return [...list].sort((a, b) => (lastAt(a) < lastAt(b) ? 1 : lastAt(a) > lastAt(b) ? -1 : 0));
};

/** 这一条后面有几条。它已经不在了就是 0 */
export function countAfter(messages: readonly ChatMessage[], id: string | undefined): number {
  const index = messages.findIndex((one) => one.id === id);
  return index < 0 ? 0 : messages.length - 1 - index;
}

/** 这一条还在就是它；删掉了，退到它前面离得最近、还在的那一条 */
export function lastKept(
  before: readonly ChatMessage[],
  now: readonly ChatMessage[],
  id: string,
): string | undefined {
  const left = new Set(now.map((one) => one.id));
  return before
    .slice(0, before.findIndex((one) => one.id === id) + 1)
    .findLast((one) => left.has(one.id))?.id;
}

export type ConversationFilter = "all" | "unread" | "group" | "person";

/** 搜会话的名称、群里的人和消息。stay 里的刚看过，只看未读时也还留着 */
export function filterConversations(
  list: readonly Conversation[],
  filter: ConversationFilter,
  query = "",
  stay: ReadonlySet<string> = new Set(),
): readonly Conversation[] {
  const word = query.trim().toLocaleLowerCase();
  const has = (text: string) => text.toLocaleLowerCase().includes(word);
  return list.filter(
    ({ id, name, members, messages, unread }) =>
      (filter === "all" ||
        (filter === "unread" ? unread || stay.has(id) : filter === "group" ? members : !members)) &&
      (!word || has(name) || members?.some(has) || messages.some((one) => has(messageText(one)))),
  );
}

export type ChatBlock =
  | { type: "time"; key: string; at: string }
  | { type: "system"; key: string; text: string }
  /** 同一个人连着发的几条 */
  | { type: "run"; key: string; mine: boolean; messages: ChatMessage[] };

/** 隔了这么多分钟，中间写一次时间 */
const PAUSE = 5;

export function chatBlocks(messages: readonly ChatMessage[]): ChatBlock[] {
  const blocks: ChatBlock[] = [];
  let last: ChatMessage | undefined;
  for (const message of messages) {
    const { id, at, system, who, mine = false } = message;
    if (!last || minutesBetween(last.at, at) >= PAUSE)
      blocks.push({ type: "time", key: `time-${id}`, at });
    const before = blocks.at(-1);
    if (system) blocks.push({ type: "system", key: id, text: message.text ?? "" });
    else if (before?.type === "run" && before.mine === mine && before.messages[0]?.who === who)
      before.messages.push(message);
    else blocks.push({ type: "run", key: id, mine, messages: [message] });
    last = message;
  }
  return blocks;
}

/** 自己发的下面那一行：14:22 已读。没发出去的由气泡自己写 */
export const sentText = ({ state, at, read }: ChatMessage): string | undefined =>
  state ? undefined : `${at.slice(11, 16)} ${read ? "已读" : "未读"}`;
