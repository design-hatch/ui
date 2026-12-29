import { createContext, type ReactNode, useContext, useState } from "react";
import { formatClock } from "../layouts/format-clock";
import type { Message } from "../layouts/messages";
import type { ChatMessage } from "../layouts/support-chat";
import { MESSAGES } from "../samples/messages";
import { useNetwork } from "./network";
import { useSession } from "./session";

/** 12 月哪天几点 */
const at = (day: number, hour: number, minute: number) => new Date(2026, 11, day, hour, minute);

/** 最后一句和消息列表上写的一样。from 不写就是对方说的 */
const LINES: Record<string, readonly { at: Date; text: string; self?: boolean }[]> = {
  张三: [
    { at: at(22, 20, 40), text: "周末去青山的话，几点出发合适？", self: true },
    { at: at(22, 20, 52), text: "早一点吧，下午可能有雨" },
    { at: at(22, 20, 52), text: "我问问大家想不想一起吃午饭" },
    { at: at(22, 20, 55), text: "好，人多的话我来订位子", self: true },
    { at: at(23, 10, 24), text: "周末的安排我发在群里了" },
  ],
  李四: [
    { at: at(23, 9, 40), text: "合同和附件都发过去了", self: true },
    { at: at(23, 9, 51), text: "文件已经收到，谢谢" },
  ],
  王五: [{ at: at(22, 17, 5), text: "下周一上午可以吗？" }],
  赵六: [{ at: at(22, 12, 30), text: "照片我晚点整理好给你" }],
  陈七: [{ at: at(21, 18, 20), text: "好的，到时候见" }],
  周八: [{ at: at(20, 11, 15), text: "新地址是南门旁边那栋" }],
};
const TALKS: Record<string, readonly ChatMessage[]> = Object.fromEntries(
  Object.entries(LINES).map(([name, lines]) => [
    name,
    lines.map(({ self, ...line }, index): ChatMessage => {
      const id = String(index);
      return self ? { ...line, id, from: "self" } : { ...line, id, from: { name } };
    }),
  ]),
);

type Talks = {
  /** 消息列表，写着每个人最后说的一句 */
  messages: readonly Message[];
  talkWith: (name: string) => readonly ChatMessage[];
  send: (name: string, text: string) => void;
  /** 没发出去的那一条再发一次 */
  resend: (name: string, id: string) => void;
  remove: (name: string) => void;
};

const TalksContext = createContext<Talks>({
  messages: MESSAGES,
  talkWith: () => [],
  send: () => {},
  resend: () => {},
  remove: () => {},
});

/** 走流程时，消息列表和对话共用的内容。退回目录就清空 */
export function TalksProvider({ children }: { children: ReactNode }) {
  const { account } = useSession();
  const { request } = useNetwork();
  const [talks, setTalks] = useState(TALKS);
  // 换了账号，之前的对话都不是自己的
  const [owner, setOwner] = useState(account.id);
  if (owner !== account.id) {
    setOwner(account.id);
    setTalks({});
  }
  const [opened] = useState(Date.now);
  // 接着今天的最后一句往下走
  const now = () => new Date(at(23, 10, 30).getTime() + Date.now() - opened);
  const change = (name: string, update: (talk: readonly ChatMessage[]) => readonly ChatMessage[]) =>
    setTalks((all) => ({ ...all, [name]: update(all[name] ?? []) }));

  const deliver = async (name: string, id: string) => {
    const mark = (state: "sending" | "sent" | "failed") =>
      change(name, (talk) =>
        talk.map((line) => (line.id === id && line.from === "self" ? { ...line, state } : line)),
      );
    mark("sending");
    await request(id).then(
      () => mark("sent"),
      () => mark("failed"),
    );
  };
  const send = (name: string, text: string) => {
    const id = `new-${Date.now()}`;
    change(name, (talk) => [...talk, { id, at: now(), from: "self", text, state: "sending" }]);
    void deliver(name, id);
  };
  const messages = MESSAGES.filter(({ name }) => talks[name]).map((message) => {
    const last = talks[message.name]?.at(-1);
    return last && last.from === "self" && "text" in last
      ? { ...message, text: last.text, time: formatClock(last.at) }
      : message;
  });
  return (
    <TalksContext
      value={{
        messages,
        talkWith: (name) => talks[name] ?? [],
        send,
        resend: (name, id) => void deliver(name, id),
        remove: (removed) =>
          setTalks((all) =>
            Object.fromEntries(Object.entries(all).filter(([name]) => name !== removed)),
          ),
      }}
    >
      {children}
    </TalksContext>
  );
}

export const useTalks = () => useContext(TalksContext);
