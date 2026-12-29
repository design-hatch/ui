import { useEffect, useEffectEvent, useRef, useState } from "react";
import { formatClock } from "../layouts/format-clock";
import type { ChatContent, ChatMessage, ChatPageProps, ChatPerson } from "../layouts/support-chat";
import { wait } from "./fake-load";

// 假装和客服对话：打开时停在设计稿画的样子，操作以后才往下走

const HELPER: ChatPerson = { name: "智能助手", initial: "助" };
const STAFF: ChatPerson = { name: "小林" };

/** 今天下午两点多少分 */
const at = (minute: number) => new Date(2026, 11, 23, 14, minute);

/** 正在排队，人工客服还没来 */
const QUEUED: readonly ChatMessage[] = [
  {
    id: "1",
    at: at(32),
    from: HELPER,
    text: "你好，我是智能助手。可以点下面的问题，也可以直接说。",
    questions: ["怎么改预约时间？", "报名以后可以退吗？", "找不到集合地点怎么办？"],
  },
  { id: "2", at: at(32), from: "self", text: "转人工" },
  { id: "3", at: at(32), from: HELPER, text: "好的，正在为你转接人工客服。" },
];
const JOINED: readonly ChatMessage[] = [
  ...QUEUED,
  { id: "4", at: at(34), from: "system", text: "今天 14:34，小林已接入" },
  { id: "5", at: at(34), from: STAFF, text: "你好，请问有什么可以帮你？" },
  {
    id: "6",
    at: at(35),
    from: "self",
    text: "想把周五下午的预约改到下周一上午，请问还有空位吗？",
  },
  { id: "7", at: at(35), from: STAFF, text: "有的，下周一 10:00 有空位。" },
  {
    id: "8",
    at: at(35),
    from: STAFF,
    type: "file",
    file: { name: "预约说明.pdf", size: 2_400_000 },
  },
];
const SETTLED: readonly ChatMessage[] = [
  ...JOINED,
  { id: "9", at: at(36), from: "self", text: "好的，那就改到 10:00" },
  { id: "10", at: at(37), from: STAFF, text: "已经改好了，到时候见。" },
];

type Stage = "helper" | "queue" | "staff" | "ended";

/** 打开时说到哪里了 */
const STARTS = {
  queued: { stage: "queue", messages: QUEUED, typing: false },
  chatting: {
    stage: "staff",
    messages: [
      ...JOINED,
      { id: "9", at: at(36), from: "self", text: "那就改到 10:00", state: "failed" },
    ],
    typing: true,
  },
  settled: { stage: "staff", messages: SETTLED, typing: false },
  ended: { stage: "ended", messages: SETTLED, typing: false },
} satisfies Record<string, { stage: Stage; messages: readonly ChatMessage[]; typing: boolean }>;

const AGENTS: Record<Stage, ChatPageProps["agent"]> = {
  helper: { ...HELPER, status: "在线客服，随时回复" },
  queue: { ...HELPER, status: "在线客服，随时回复" },
  staff: { ...STAFF, status: "人工客服，在线" },
  ended: { ...STAFF, status: "人工客服，已结束" },
};

/** 智能助手的回答 */
const ANSWERS: Record<string, string> = {
  "怎么改预约时间？": "在“我的预约”里打开这次预约，点“改时间”。开始前 2 小时都可以改。",
  "报名以后可以退吗？": "可以。开始前 2 小时都能取消报名，费用会原路退回。",
  "找不到集合地点怎么办？": "活动详情里有地图，点“去这里”可以导航，也可以直接联系发起人。",
};

const IMAGE = require("../../assets/photos/riverside.jpg");
const FILE = { name: "预约截图.pdf", size: 1_200_000 };

/** 返回的直接交给聊天页。发的第二条会失败一次，用来看重发；打开时已经有没发出去的，就不再失败 */
export function useSampleChat(start: keyof typeof STARTS) {
  const first = STARTS[start];
  const [messages, setMessages] = useState<readonly ChatMessage[]>(first.messages);
  const [typing, setTyping] = useState(first.typing);
  const [stage, setStage] = useState<Stage>(first.stage);
  /** 用户说过话了，排队才往前走 */
  const [talked, setTalked] = useState(false);
  const [opened] = useState(Date.now);
  // 等的这一会儿可能已经换人接待了，另外记一份最新的
  const latest = useRef<Stage>(first.stage);
  const enter = (next: Stage) => {
    latest.current = next;
    setStage(next);
  };
  const added = useRef(0);
  const posted = useRef(0);
  const failed = useRef(start === "chatting");
  const canceled = useRef(new Set<string>());

  /** 从最后一条的时间接着走 */
  const now = () => {
    const last = first.messages[first.messages.length - 1]!.at;
    return new Date(last.getTime() + Date.now() - opened);
  };
  const add = (message: DistributiveOmit<ChatMessage, "id" | "at">) => {
    added.current += 1;
    const id = `new-${added.current}`;
    setMessages((all) => [...all, { ...message, id, at: now() } as ChatMessage]);
    return id;
  };
  const patch = (id: string, change: { state: "sending" | "sent" | "failed"; progress?: number }) =>
    setMessages((all) =>
      all.map((message) =>
        message.id === id && message.from === "self" ? { ...message, ...change } : message,
      ),
    );
  const say = async (from: ChatPerson, text: string) => {
    setTyping(true);
    await wait(1500);
    setTyping(false);
    add({ from, text });
  };

  const reply = async (text: string) => {
    if (latest.current === "staff") {
      await say(STAFF, text.includes("10:00") ? "已经改好了，到时候见。" : "好的，收到。");
    } else if (latest.current === "helper" && text.includes("人工")) {
      await say(HELPER, "好的，正在为你转接人工客服。");
      enter("queue");
    } else {
      const unknown =
        latest.current === "queue"
          ? "记下了，人工客服接入后会看到。"
          : "我还不会回答这个，可以发“转人工”找人工客服。";
      await say(HELPER, ANSWERS[text] ?? unknown);
    }
  };

  /** 发出去，返回成功没有 */
  const deliver = async (id: string, content: ChatContent) => {
    canceled.current.delete(id);
    const failing = !failed.current && posted.current > 1;
    if (failing) failed.current = true;
    if (content.type === "file") {
      for (let progress = 0; progress < (failing ? 60 : 100); progress += 5) {
        patch(id, { state: "sending", progress });
        await wait(200);
        if (canceled.current.has(id)) return;
      }
    } else {
      patch(id, { state: "sending" });
      await wait(1000);
    }
    patch(id, { state: failing ? "failed" : "sent" });
    if (!failing) await reply("text" in content ? content.text : "");
  };
  const post = (content: ChatContent) => {
    setTalked(true);
    posted.current += 1;
    void deliver(add({ ...content, from: "self", state: "sending" }), content);
  };

  // 排着队又留了言，过一会儿就有人接入
  const join = useEffectEvent(() => {
    enter("staff");
    add({ from: "system", text: `今天 ${formatClock(now())}，小林已接入` });
    void say(STAFF, "你好，请问有什么可以帮你？");
  });
  const waiting = stage === "queue" && talked;
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => join(), 8000);
    return () => clearTimeout(timer);
  }, [waiting]);

  return {
    stage,
    chat: {
      agent: AGENTS[stage],
      messages,
      typing,
      ended: stage === "ended",
      onSend: (text: string) => post({ text }),
      onAddImage: () => post({ type: "image", image: IMAGE, description: "江边步道" }),
      onAddFile: () => post({ type: "file", file: FILE }),
      onResend: (id: string) => {
        const message = messages.find((each) => each.id === id);
        if (message?.from === "self") void deliver(id, message);
      },
      onCancel: (id: string) => {
        canceled.current.add(id);
        patch(id, { state: "failed" });
      },
    },
    cancelQueue: () => {
      enter("helper");
      void say(HELPER, "已经取消排队。需要人工客服时，发“转人工”就可以。");
    },
  };
}

type DistributiveOmit<T, Key extends PropertyKey> = T extends unknown ? Omit<T, Key> : never;
