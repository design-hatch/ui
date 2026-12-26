import { useState } from "react";
import { toast } from "@/components/ui/toast";
import type { Request } from "./attempt";
import { followFocus } from "./follow-focus";
import type { ScheduleBrief, ScheduleItem } from "./schedule-item";
import type { Span } from "./schedule-time.ts";
import { useLatestSave } from "./use-latest-save";

/** 交给接口的几件事，没成功时返回原因 */
export type ScheduleRequests = {
  /** 拖着改了时间 */
  onMove: Request<[id: string, span: Span]>;
  /** 新建和编辑 */
  onSave: Request<[id: string, brief: ScheduleBrief]>;
  onRemove: Request<[id: string]>;
};

/** 日程的数据。拖动先改画面再存，没存上就放回原来的时间；别的等存好了再改 */
export function useSchedule(
  initial: readonly ScheduleItem[],
  { onMove, onSave, onRemove }: ScheduleRequests,
) {
  const [items, setItems] = useState(initial);
  const change = (id: string, patch: Partial<ScheduleItem>) =>
    setItems((now) => now.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const keep = useLatestSave<Span & { title: string }>(
    (id, { start, end }) => onMove(id, { start, end }),
    (id, { start, end, title }, reason) => {
      followFocus(`[data-event="${id}"]`, "button", () => change(id, { start, end }));
      toast.error(`没有改“${title}”的时间：${reason}，已放回原处`);
    },
  );
  return {
    items,
    move: ({ id, title, start, end }: ScheduleItem, span: Span) => {
      change(id, span);
      void keep(id, { start, end, title }, { ...span, title });
    },
    add: async (brief: ScheduleBrief) => {
      const id = `new-${items.length + 1}-${Date.now()}`;
      const reason = await onSave(id, brief);
      if (reason) return reason;
      setItems((now) => [...now, { ...brief, id }]);
    },
    save: async (id: string, brief: ScheduleBrief) => {
      const reason = await onSave(id, brief);
      if (reason) return reason;
      change(id, brief);
    },
    remove: async (id: string) => {
      const reason = await onRemove(id);
      if (reason) return reason;
      setItems((now) => now.filter((item) => item.id !== id));
    },
  };
}
