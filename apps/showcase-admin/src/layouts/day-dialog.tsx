import { type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useOpened } from "./form-dialog";
import { dayName, weekdayName } from "./schedule-time.ts";

/** 正在看哪一天的全部。props 传给 DayDialog */
export function useDayDialog() {
  const [day, setDay] = useState<{ day: string }>();
  /** 关好以后要做的 */
  const after = useRef<() => void>(undefined);
  return {
    read: (day: string) => setDay({ day }),
    /** 从里面点开别的对话框时用：先关上，焦点还回去了再打开，不然新的那个会丢了焦点。没有开着就直接打开 */
    leave: (run: () => void) => {
      if (!day) return run();
      after.current = run;
      setDay(undefined);
    },
    props: {
      day,
      onClose: () => setDay(undefined),
      onClosed: () => {
        const run = after.current;
        after.current = undefined;
        run?.();
      },
    },
  };
}

/** 月历上一天放不下时，点“还有几项”看全部 */
export function DayDialog({
  day,
  what,
  onClose,
  onClosed,
  children,
}: {
  /** 没有时是关着的 */
  day: { day: string } | undefined;
  /** 例如“日程” */
  what: string;
  onClose: () => void;
  onClosed: () => void;
  children: (day: string) => ReactNode;
}) {
  const shown = useOpened(day, () => {})?.day;
  return (
    <Dialog
      open={day !== undefined}
      onOpenChange={onClose}
      title={shown ? `${dayName(shown)} ${weekdayName(shown)}的${what}` : ""}
      onClosed={onClosed}
      footer={
        <Button variant="outline" onClick={onClose}>
          关闭
        </Button>
      }
    >
      <div className="flex flex-col gap-1">{shown && children(shown)}</div>
    </Dialog>
  );
}
