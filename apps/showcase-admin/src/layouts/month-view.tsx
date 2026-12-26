import type { ReactNode } from "react";
import { dateOf, monthOf } from "@/components/ui/date";
import { MonthDayCell } from "@/components/ui/month-day-cell";
import { weekdayName, weeksOf } from "./schedule-time.ts";

/** 一个月的格子，几周平分高度，屏幕矮了就滚动。日程页和看板的日历看法共用 */
export function MonthView({
  month,
  today,
  label,
  itemsOf,
  onAdd,
  onMore,
}: {
  /** 写成 2026-12 */
  month: string;
  today: string;
  /** 读屏念的名称 */
  label: string;
  /** 这一天的全部，一件一个 CalendarEvent，没有就是空的 */
  itemsOf: (day: string) => ReactNode[];
  onAdd: (day: string) => void;
  /** 点了“还有几项” */
  onMore: (day: string) => void;
}) {
  const weeks = weeksOf(month);
  return (
    <div className="relative min-h-0 flex-1 overflow-auto">
      <div role="table" aria-label={label} className="flex min-h-full min-w-160 flex-col">
        <div role="row" className="sticky top-0 z-10 grid grid-cols-7 bg-ui-bg-surface">
          {weeks[0]?.map((day) => (
            <div
              key={day}
              role="columnheader"
              className="flex h-8 items-center px-3 text-ui-sm font-medium text-ui-text-secondary"
            >
              {weekdayName(day)}
            </div>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0]} role="row" className="grid flex-1 grid-cols-7">
            {week.map((day) => (
              <MonthDayCell
                key={day}
                date={dateOf(day)}
                today={day === today}
                outside={monthOf(day) !== month}
                onAdd={() => onAdd(day)}
                onMore={() => onMore(day)}
              >
                {itemsOf(day)}
              </MonthDayCell>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
