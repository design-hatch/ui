import { useState } from "react";
import { CalendarEvent } from "@/components/ui/calendar-event";
import { monthOf } from "@/components/ui/date";
import { DayDialog } from "./day-dialog";
import { MonthView } from "./month-view";
import { PeriodNav } from "./period-nav";
import { turn, viewTitle } from "./schedule-time.ts";
import type { Stage, Task } from "./task";

/** 同一批任务按截止日期排在月历上 */
export function TaskCalendar({
  stages,
  tasks,
  today,
  onOpen,
  onAdd,
}: {
  stages: readonly Stage[];
  tasks: readonly Task[];
  today: string;
  onOpen: (task: Task) => void;
  /** 点了日期，在这一天截止 */
  onAdd: (due: string) => void;
}) {
  const [day, setDay] = useState(today);
  const [reading, setReading] = useState<{ day: string }>();
  const title = viewTitle("month", day);
  const itemsOf = (day: string, open = onOpen) =>
    tasks
      .filter(({ due }) => due === day)
      .map((task) => (
        <div key={task.id} data-card={task.id}>
          <CalendarEvent
            title={task.name}
            calendar={stages.find(({ id }) => id === task.stage)?.title}
            onClick={() => open(task)}
          />
        </div>
      ));
  return (
    <>
      <div className="flex h-12 shrink-0 items-center border-b border-ui-border-default px-6">
        <PeriodNav
          view="month"
          title={title}
          onToday={() => setDay(today)}
          onTurn={(step) => setDay(turn("month", day, step))}
        />
      </div>
      <MonthView
        month={monthOf(day)}
        today={today}
        label={`${title}截止的任务`}
        itemsOf={(day) => itemsOf(day)}
        onAdd={onAdd}
        onMore={(day) => setReading({ day })}
      />
      <DayDialog day={reading} what="任务" onClose={() => setReading(undefined)}>
        {(day) =>
          itemsOf(day, (task) => {
            setReading(undefined);
            onOpen(task);
          })
        }
      </DayDialog>
    </>
  );
}
