import { useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { type Approval, decide } from "./approval";
import { type Decision, nextPending, verbOf } from "./approval-progress.ts";
import type { Request } from "./attempt";
import { usePending } from "./use-pending";

export type ApprovalActions = {
  /** 同意或拒绝一条。没做成时返回原因，这一条还能再处理 */
  onDecide: Request<[approval: Approval, decision: Decision]>;
  /** 发表评论，没成功时返回原因 */
  onComment: Request<[approval: Approval, text: string]>;
};

/**
 * 一条接一条地审批。处理过的留在原来的位置，翻回去能看到走到哪一步了。
 * 等接口时可能已经翻到别的一条，所以谁在处理、谁在发表都按 id 记
 */
export function useApprovals(
  initial: readonly Approval[],
  { now, me, onDecide, onComment }: ApprovalActions & { now: string; me: string },
) {
  const [items, setItems] = useState(initial);
  const [current, setCurrent] = useState<string | undefined>(() => initial[0]?.id);
  const [drafts, setDrafts] = useState<Readonly<Record<string, string>>>({});
  const deciding = usePending();
  const sending = usePending();

  const index = items.findIndex(({ id }) => id === current);
  const item = items[index];
  const latest = useRef({ items, current });
  latest.current = { items, current };

  const update = (id: string, change: (approval: Approval) => Approval) =>
    setItems((before) => before.map((one) => (one.id === id ? change(one) : one)));

  return {
    item,
    previous: items[index - 1],
    next: index < 0 ? undefined : items[index + 1],
    show: setCurrent,

    deciding: deciding.has(current),
    /** 处理完换到下一条没处理的，都处理完了 item 就是空的。没做成时返回原因 */
    decide: async (target: Approval, decision: Decision) => {
      const reason = await deciding.run(target.id, () => onDecide(target, decision));
      if (reason !== undefined) return reason;
      update(target.id, (one) => decide(one, { ...decision, by: me, at: now }));
      toast.success(`已${verbOf(decision)}“${target.title}”`);
      const { items, current } = latest.current;
      // 等的时候翻到了别的一条，就停在那里
      if (current === target.id) setCurrent(nextPending(items, target.id)?.id);
    },

    draft: (current && drafts[current]) ?? "",
    setDraft: (draft: string) =>
      current && setDrafts((before) => ({ ...before, [current]: draft })),
    sending: sending.has(current),
    comment: async (target: Approval, text: string) => {
      const reason = await sending.run(target.id, () => onComment(target, text));
      if (reason !== undefined) return reason;
      update(target.id, (one) => ({
        ...one,
        records: [
          ...one.records,
          {
            id: `said-${one.records.length}`,
            name: me,
            action: "发表了评论",
            time: now,
            comment: text,
          },
        ],
      }));
      setDrafts((before) => ({ ...before, [target.id]: "" }));
    },
  };
}
