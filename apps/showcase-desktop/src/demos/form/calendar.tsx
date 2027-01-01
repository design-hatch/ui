import { useState } from "react";
import { Calendar, type DateRange } from "@ui/desktop/calendar";
import { Row } from "../../row";

const calendarCard =
  "max-w-full overflow-x-auto rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-3 shadow-ui-sm";
const calendarWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00`).getDay());

export function CalendarDemo() {
  const [day, setDay] = useState<string | null>("2026-12-25");
  const [both, setBoth] = useState<string | null>("2026-12-25 14:30");
  const [time, setTime] = useState<string | null>("14:30");
  const [range, setRange] = useState<DateRange | null>({ from: "2026-12-28", to: "2027-01-08" });
  const [work, setWork] = useState<string | null>(null);
  return (
    <>
      <Row label="单选">
        <div className={calendarCard}>
          <Calendar value={day} onValueChange={setDay} />
        </div>
      </Row>
      <Row label="日期和时间">
        <div className={calendarCard}>
          <Calendar mode="datetime" value={both} onValueChange={setBoth} />
        </div>
      </Row>
      <Row label="只选时间">
        <div className={calendarCard}>
          <Calendar mode="time" value={time} onValueChange={setTime} />
        </div>
      </Row>
      <Row label="范围">
        <div className={calendarCard}>
          <Calendar mode="range" value={range} onValueChange={setRange} />
        </div>
      </Row>
      <Row label="范围，一个月">
        <div className={calendarCard}>
          <Calendar mode="range" months={1} value={range} onValueChange={setRange} />
        </div>
      </Row>
      <Row label="有不能选的">
        <div className={calendarCard}>
          <Calendar
            value={work}
            onValueChange={setWork}
            min="2026-12-10"
            max="2027-01-20"
            isDateDisabled={calendarWeekend}
          />
        </div>
      </Row>
    </>
  );
}
