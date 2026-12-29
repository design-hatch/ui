import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DateField, type DateRange } from "@/components/ui/date-field";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { Row } from "../../row";

const RANGE: DateRange = { from: "2026-12-01", to: "2026-12-23" };

export function DateFieldDemo() {
  const [none, setNone] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>("2026-12-23");
  const [moment, setMoment] = useState<string | null>("2026-12-23 14:30");
  const [range, setRange] = useState<DateRange | null>(RANGE);
  const [month, setMonth] = useState<string | null>("2026-12");
  const [time, setTime] = useState<string | null>("14:30");
  return (
    <>
      <Row label="没有选">
        <DateField aria-label="日期" value={none} onValueChange={setNone} className="w-44" />
        <DateField
          type="datetime"
          aria-label="日期和时间"
          value={null}
          onValueChange={() => {}}
          className="w-52"
        />
        <DateField
          type="range"
          aria-label="起止日期"
          value={null}
          onValueChange={() => {}}
          className="w-63"
        />
        <DateField
          type="time"
          aria-label="时间"
          value={null}
          onValueChange={() => {}}
          className="w-44"
        />
      </Row>
      <Row label="已选">
        <DateField
          aria-label="日期"
          clearable
          value={day}
          onValueChange={setDay}
          className="w-44"
        />
        <DateField
          type="datetime"
          aria-label="日期和时间"
          value={moment}
          onValueChange={setMoment}
          className="w-52"
        />
        <DateField
          type="range"
          aria-label="起止日期"
          clearable
          value={range}
          onValueChange={setRange}
          className="w-68"
        />
        <DateField
          type="month"
          aria-label="月份"
          value={month}
          onValueChange={setMonth}
          className="w-44"
        />
        <DateField
          type="time"
          aria-label="时间"
          value={time}
          onValueChange={setTime}
          className="w-44"
        />
      </Row>
      <Row label="表单项里">
        <InForm />
      </Row>
      <Row label="对话框里">
        <InDialog />
      </Row>
      <Row label="手机上的表单里">
        <DateField
          size="lg"
          aria-label="日期"
          value={day}
          onValueChange={setDay}
          className="w-80"
        />
      </Row>
      <Row label="错误、禁用">
        <DateField aria-label="日期" error value={null} onValueChange={() => {}} className="w-44" />
        <DateField aria-label="日期" disabled value={day} onValueChange={setDay} className="w-44" />
        <DateField
          type="range"
          aria-label="起止日期"
          disabled
          value={range}
          onValueChange={setRange}
          className="w-63"
        />
      </Row>
    </>
  );
}

function InForm() {
  const [start, setStart] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [range, setRange] = useState<DateRange | null>(null);
  const [rangeError, setRangeError] = useState<string | null>(null);
  return (
    <>
      <FormItem
        label="上线日期"
        description="只能选 12 月里的日子"
        {...(startError !== null && { error: startError })}
        className="w-62"
      >
        <DateField
          min="2026-12-01"
          max="2026-12-31"
          value={start}
          onValueChange={setStart}
          onInvalid={setStartError}
        />
      </FormItem>
      <FormItem
        label="活动时间"
        description="开始和结束都算在里面"
        {...(rangeError !== null && { error: rangeError })}
        className="w-68"
      >
        <DateField
          type="range"
          value={range}
          onValueChange={setRange}
          onInvalid={setRangeError}
          clearable
        />
      </FormItem>
    </>
  );
}

function InDialog() {
  const [open, setOpen] = useState(false);
  const [moment, setMoment] = useState<string | null>(null);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        安排发布
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="安排发布"
        footer={<Button onClick={() => setOpen(false)}>保存</Button>}
      >
        <FormItem label="发布时间">
          <DateField type="datetime" value={moment} onValueChange={setMoment} />
        </FormItem>
      </Dialog>
    </>
  );
}
