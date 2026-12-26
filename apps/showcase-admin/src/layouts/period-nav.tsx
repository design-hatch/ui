import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import type { ScheduleView } from "./schedule-time.ts";

const LABELS: Readonly<Record<ScheduleView, readonly [string, string]>> = {
  month: ["上个月", "下个月"],
  week: ["上一周", "下一周"],
  day: ["前一天", "后一天"],
};

/** 日历左上角：回到今天、往前往后一段、现在是哪一段 */
export const PeriodNav = ({
  view,
  title,
  heading: Heading = "h2",
  onToday,
  onTurn,
}: {
  view: ScheduleView;
  title: string;
  /** 页面没有别的标题时用 h1 */
  heading?: "h1" | "h2";
  onToday: () => void;
  onTurn: (step: -1 | 1) => void;
}) => (
  <div className="flex min-w-0 items-center gap-2">
    <Button variant="outline" onClick={onToday}>
      今天
    </Button>
    <IconButton icon={ChevronLeft} label={LABELS[view][0]} onClick={() => onTurn(-1)} />
    <IconButton icon={ChevronRight} label={LABELS[view][1]} onClick={() => onTurn(1)} />
    <Heading
      aria-live="polite"
      className="min-w-0 truncate text-ui-xl font-semibold text-ui-text-primary"
    >
      {title}
    </Heading>
  </div>
);
