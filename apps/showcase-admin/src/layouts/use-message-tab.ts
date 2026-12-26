import { useState } from "react";
import type { Message } from "./message-entries";
import { countsOf, inTab, type MessageTab } from "./message-tabs.ts";

const LABELS: Readonly<Record<MessageTab, string>> = {
  all: "全部",
  pending: "待处理",
  mention: "提到我的",
  system: "系统",
};

/** 现在看的是哪一类 */
export function useMessageTab(messages: readonly Message[], tabs: readonly MessageTab[]) {
  const [tab, setTab] = useState<MessageTab>("all");
  const [handled, setHandled] = useState<ReadonlySet<string>>(new Set());
  const counts = countsOf(messages);
  return {
    tab,
    setTab: (next: MessageTab) => {
      setTab(next);
      setHandled(new Set());
    },
    /** 给 Tabs 用 */
    items: tabs.map((value) => ({ value, label: LABELS[value], count: counts[value] })),
    found: inTab(messages, tab, handled),
    /** 要处理这一条了，处理完也先留在这一类里 */
    keep: ({ id }: Message) => setHandled((before) => new Set(before).add(id)),
  };
}

/** 点了“全部已读”以后按钮就不能点了，焦点放到现在这一类上 */
export const focusTab = (root: HTMLElement | null) =>
  root?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();

/** 一条都没有时写什么 */
export const NO_MESSAGE: Readonly<Record<MessageTab, { title: string; description: string }>> = {
  all: { title: "还没有消息", description: "有人找你、任务做完时会出现在这里。" },
  pending: { title: "都处理完了", description: "有新的审批时会出现在这里。" },
  mention: { title: "还没有人提到你", description: "别人用 @ 提到你时会出现在这里。" },
  system: { title: "还没有系统消息", description: "导入、导出做完时会出现在这里。" },
};
