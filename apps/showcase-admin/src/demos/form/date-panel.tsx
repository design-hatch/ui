import type { ReactNode } from "react";
import { useState } from "react";
import { DatePanel, type DateRange } from "@ui/admin/date-panel";
import { Row } from "../../row";

const Card = ({ children }: { children: ReactNode }) => (
  <div className="max-w-full rounded-ui-md bg-ui-bg-raised ground-ui-raised shadow-ui-lg">
    {children}
  </div>
);

/** 设计稿里的今天是 2026-12-23；这里跟着真的今天走 */
export function DatePanelDemo() {
  const [day, setDay] = useState<string | null>("2026-12-25");
  const [moment, setMoment] = useState<string | null>("2026-12-25 14:30");
  const [range, setRange] = useState<DateRange | null>({ from: "2026-12-01", to: "2026-12-23" });
  const [month, setMonth] = useState<string | null>("2026-12");
  const [time, setTime] = useState<string | null>("14:30");
  const [limited, setLimited] = useState<string | null>(null);
  const [limitedMoment, setLimitedMoment] = useState<string | null>("2026-12-24 10:00");
  return (
    <>
      <Row label="日期">
        <Card>
          <DatePanel value={day} onValueChange={setDay} />
        </Card>
        <Picked value={day} />
      </Row>
      <Row label="日期和时间">
        <Card>
          <DatePanel type="datetime" value={moment} onValueChange={setMoment} />
        </Card>
        <Picked value={moment} />
      </Row>
      <Row label="范围">
        <Card>
          <DatePanel type="range" value={range} onValueChange={setRange} />
        </Card>
        <Picked value={range && `${range.from} 至 ${range.to}`} />
      </Row>
      <Row label="范围，一个月">
        <Card>
          <DatePanel type="range" months={1} value={range} onValueChange={setRange} />
        </Card>
      </Row>
      <Row label="月份、时间">
        <Card>
          <DatePanel type="month" value={month} onValueChange={setMonth} />
        </Card>
        <Card>
          <DatePanel type="time" value={time} onValueChange={setTime} />
        </Card>
        <Picked value={`${month} ${time}`} />
      </Row>
      <Row label="有时间限制">
        <Card>
          <DatePanel
            min="2026-12-08"
            max="2027-01-15"
            isDateDisabled={isWeekend}
            value={limited}
            onValueChange={setLimited}
          />
        </Card>
        <Card>
          <DatePanel
            type="datetime"
            min="2026-12-24 09:30"
            max="2026-12-28 18:00"
            value={limitedMoment}
            onValueChange={setLimitedMoment}
          />
        </Card>
      </Row>
    </>
  );
}

const Picked = ({ value }: { value: string | null }) => (
  <span className="font-ui-number text-ui-sm text-ui-text-secondary">{value ?? "没有选"}</span>
);

/** 星期六和星期日 */
const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00Z`).getUTCDay());
