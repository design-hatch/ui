import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { DateField } from "@ui/desktop/date-field";
import { Row } from "../../row";

const DATE_FIELD_KINDS = [
  { type: "date", label: "日期", value: "2026-12-25", wrong: "2026-13-25" },
  { type: "time", label: "时间", value: "14:30", wrong: "25:30" },
  { type: "datetime", label: "日期和时间", value: "2026-12-25 14:30", wrong: "2026-12-25 25:30" },
] as const;

const dateFieldRange = { from: "2026-12-28", to: "2027-01-08" };

function DateFieldForm() {
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex w-full flex-wrap items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent([...new FormData(event.currentTarget).values()].join("，") || "空的");
      }}
      onReset={() => setSent("")}
    >
      <DateField
        className="w-54"
        label="开会时间"
        type="datetime"
        name="meet"
        min="2026-12-20 09:00"
        description="写 20261226 1430 也认得出"
      />
      <DateField
        className="w-54"
        label="休假"
        type="range"
        name="off"
        defaultValue={dateFieldRange}
      />
      <div className="flex w-full items-center gap-2">
        <Button type="submit">提交</Button>
        <Button type="reset" variant="secondary">
          恢复
        </Button>
        {sent && <span className="text-ui-sm text-ui-text-secondary">提交了：{sent}</span>}
      </div>
    </form>
  );
}

export function DateFieldDemo() {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        {DATE_FIELD_KINDS.map(({ type, label, value, wrong }) => (
          <Row key={type} label={label}>
            <div className="flex flex-wrap items-start gap-3">
              <DateField className="w-54" type={type} label={label} />
              <DateField className="w-54" type={type} label={label} defaultValue={value} />
              <DateField
                className="w-54"
                type={type}
                label={label}
                defaultValue={wrong}
                error={type === "date" ? "没有这个日期" : "没有这个时间"}
              />
              <DateField className="w-54" type={type} label={label} defaultValue={value} disabled />
            </div>
          </Row>
        ))}
        <Row label="日期范围">
          <div className="flex flex-wrap items-start gap-3">
            <DateField className="w-54" type="range" label="日期范围" />
            <DateField
              className="w-54"
              type="range"
              label="日期范围"
              defaultValue={dateFieldRange}
            />
            <DateField
              className="w-54"
              type="range"
              label="日期范围"
              defaultValue={{ from: "2026-12-28", to: "2026-12-08" }}
              error="结束要晚于开始"
            />
            <DateField
              className="w-54"
              type="range"
              label="日期范围"
              defaultValue={dateFieldRange}
              disabled
            />
          </div>
        </Row>
        <Row label="表单">
          <DateFieldForm />
        </Row>
      </div>
      <Row label="放在窗口底色上">
        <DateField className="w-54" label="截止日期" defaultValue="2026-12-25" />
        <DateField className="w-54" label="截止日期" size="lg" required />
      </Row>
    </>
  );
}
