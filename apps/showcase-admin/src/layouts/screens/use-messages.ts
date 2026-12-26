import { useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";
import { renderLink } from "../../render-link";
import { ACCOUNT } from "../../samples/account";
import { fakeRequest, sampleNow } from "../../samples/fake-request";
import { MESSAGES } from "../../samples/messages";
import { NOW } from "../../samples/workspace";
import type { Decided } from "../approval-progress.ts";
import type { Message, MessageSource } from "../message-entries";
import { useGo } from "./use-go";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** 从消息打开一条已经处理过的审批时，处理的结果 */
    decided?: Decided;
  }
}

// 消息只有一份，铃铛和消息页都从这里取。换一屏整页都会重新打开，记在外面数字才对得上，刷新以后重来
let messages: readonly Message[] = MESSAGES;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const change = (update: (message: Message) => Message, id?: string) => {
  messages = messages.map((one) => (id === undefined || one.id === id ? update(one) : one));
  for (const listener of listeners) listener();
};

/** 审批处理过了，不管是在消息里还是在审批页 */
export const markDecided = (id: string, decided: Decided) =>
  change((one) => (one.kind === "approval" ? { ...one, decided, unread: false } : one), id);

/** 铃铛和消息页都要的：消息、能做的操作，点了去哪里 */
export function useMessages(): MessageSource {
  const go = useGo();
  return {
    messages: useSyncExternalStore(subscribe, () => messages).map((one) =>
      // 处理过的要把结果带过去，不能只给地址
      one.decided ? { ...one, href: undefined } : one,
    ),
    now: NOW,
    onOpen: ({ id, kind, decided, href }) => {
      change((one) => ({ ...one, unread: false }), id);
      if (kind === "approval" && decided && id === "travel") go("流程_审批", { decided });
      else if (!href) toast.text("这里还没做");
    },
    onReadAll: async () => {
      const reason = await fakeRequest();
      if (reason) return reason;
      change((one) => ({ ...one, unread: false }));
    },
    onDecide: async ({ id }, decision) => {
      const reason = await fakeRequest();
      if (reason) return reason;
      markDecided(id, { ...decision, by: ACCOUNT.name, at: sampleNow("14:30") });
    },
    renderLink,
  };
}
