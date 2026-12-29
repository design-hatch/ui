import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarEvent } from "@/components/ui/calendar-event";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { MonthDayCell } from "@/components/ui/month-day-cell";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

type Event = { title: string; tone: 1 | 2 | 3 | 4; time?: string };

/** 每个月的几号有哪些 */
const EVENTS: Readonly<Record<number, readonly Event[]>> = {
  3: [{ title: "周会", tone: 1, time: "10:00" }],
  9: [
    { title: "周会", tone: 1, time: "10:00" },
    { title: "新功能培训", tone: 3, time: "14:00" },
    { title: "一对一", tone: 2, time: "16:30" },
  ],
  17: [
    { title: "团队活动", tone: 2 },
    { title: "周会", tone: 1, time: "10:00" },
    { title: "评审", tone: 1, time: "11:00" },
    { title: "培训", tone: 3, time: "14:00" },
    { title: "看牙", tone: 4, time: "18:00" },
  ],
  26: [{ title: "月底对账", tone: 1, time: "09:30" }],
};

const DAYS = ["一", "二", "三", "四", "五", "六", "日"];

/** 这个月要画的几周，从周一开始，前后补上别的月份 */
function weeksOf(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const before = (first.getDay() + 6) % 7;
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return Array.from({ length: Math.ceil((before + last) / 7) }, (_, week) =>
    DAYS.map(
      (_day, day) => new Date(month.getFullYear(), month.getMonth(), 1 - before + week * 7 + day),
    ),
  );
}

const open = () => toast.success("点开了日程");
const lines = (events: readonly Event[]) =>
  events.map((event) => (
    <CalendarEvent key={`${event.time}${event.title}`} {...event} onClick={open} />
  ));

export function MonthDayCellDemo() {
  const [today] = useState(() => new Date());
  const [month, setMonth] = useState(today);
  const [picked, setPicked] = useState<Date>();
  const [reading, setReading] = useState(false);
  const turn = (step: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  const title = `${month.getFullYear()}年${month.getMonth() + 1}月`;
  return (
    <>
      <Row label="三种">
        <div
          role="table"
          aria-label="三种样子"
          className="border-t border-l border-ui-border-subtle"
        >
          <div role="row" className="flex">
            <MonthDayCell date={new Date(2026, 11, 9)} className="w-42">
              {lines(EVENTS[9] ?? [])}
            </MonthDayCell>
            <MonthDayCell date={new Date(2026, 11, 17)} today className="w-42">
              {lines(EVENTS[17] ?? [])}
            </MonthDayCell>
            <MonthDayCell date={new Date(2027, 0, 1)} outside className="w-42">
              {lines(EVENTS[3] ?? [])}
            </MonthDayCell>
          </div>
        </div>
      </Row>
      <Row label="完整的一个月">
        <div className="flex w-full items-center gap-2">
          <h3 aria-live="polite" className="text-ui-lg font-semibold text-ui-text-primary">
            {title}
          </h3>
          <IconButton icon={ChevronLeft} label="上个月" size="sm" onClick={() => turn(-1)} />
          <IconButton icon={ChevronRight} label="下个月" size="sm" onClick={() => turn(1)} />
        </div>
        <div
          role="table"
          aria-label={title}
          className="w-full min-w-0 overflow-hidden rounded-ui-lg border-t border-l border-ui-border-subtle"
        >
          <div role="row" className="grid grid-cols-7">
            {DAYS.map((day) => (
              <div
                key={day}
                role="columnheader"
                className="border-r border-b border-ui-border-subtle px-3 py-2 text-ui-xs text-ui-text-secondary"
              >
                <span className="sr-only">星期</span>
                {day}
              </div>
            ))}
          </div>
          {weeksOf(month).map((week) => (
            <div key={week[0]?.getTime()} role="row" className="grid grid-cols-7">
              {week.map((date) => {
                const outside = date.getMonth() !== month.getMonth();
                return (
                  <MonthDayCell
                    key={date.getTime()}
                    date={date}
                    outside={outside}
                    today={date.toDateString() === today.toDateString()}
                    onAdd={() => toast.success(`在${date.getMonth() + 1}月${date.getDate()}日新建`)}
                    onMore={() => {
                      setPicked(date);
                      setReading(true);
                    }}
                  >
                    {!outside && lines(EVENTS[date.getDate()] ?? [])}
                  </MonthDayCell>
                );
              })}
            </div>
          ))}
        </div>
        <Dialog
          open={reading}
          onOpenChange={setReading}
          title={picked ? `${picked.getMonth() + 1}月${picked.getDate()}日的日程` : ""}
          footer={
            <Button variant="outline" onClick={() => setReading(false)}>
              关闭
            </Button>
          }
        >
          <div className="flex flex-col gap-1">{lines(EVENTS[picked?.getDate() ?? 0] ?? [])}</div>
        </Dialog>
      </Row>
    </>
  );
}
