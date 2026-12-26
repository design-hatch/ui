import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useOpened } from "./form-dialog";
import { dayName, weekdayName } from "./schedule-time.ts";

/** 月历上一天放不下时，点“还有几项”看全部 */
export function DayDialog({
  day,
  what,
  onClose,
  focusAfterClose,
  children,
}: {
  /** 没有时是关着的 */
  day: { day: string } | undefined;
  /** 例如“日程” */
  what: string;
  onClose: () => void;
  focusAfterClose?: () => HTMLElement | null | undefined;
  children: (day: string) => ReactNode;
}) {
  const shown = useOpened(day, () => {})?.day;
  return (
    <Dialog
      open={day !== undefined}
      onOpenChange={onClose}
      title={shown ? `${dayName(shown)} ${weekdayName(shown)}的${what}` : ""}
      focusAfterClose={focusAfterClose}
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
