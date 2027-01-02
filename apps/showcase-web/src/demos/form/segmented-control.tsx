import { useState } from "react";
import { SegmentedControl } from "@ui/web/segmented-control";
import { Row } from "../../row";

const options = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    value: String(index + 1),
    label: `选项 ${index + 1}`,
  }));

export function SegmentedControlDemo() {
  const [cycle, setCycle] = useState("year");
  return (
    <div className="flex flex-col gap-4">
      <Row label="2 段">
        <SegmentedControl label="两个选项" options={options(2)} />
      </Row>
      <Row label="3 段">
        <SegmentedControl label="三个选项" options={options(3)} />
      </Row>
      <Row label="4 段">
        <SegmentedControl label="四个选项" options={options(4)} />
      </Row>
      <Row label="带好处">
        <SegmentedControl
          label="付费周期"
          options={[
            { value: "month", label: "按月付" },
            {
              value: "year",
              label: "按年付",
              badge: <span className="text-ui-success-text">省 20%</span>,
            },
          ]}
          value={cycle}
          onValueChange={setCycle}
        />
        <span className="text-ui-lg">{cycle === "year" ? "每月 48 元" : "每月 60 元"}</span>
      </Row>
      <Row label="占满一行">
        <SegmentedControl
          label="几个人来"
          fill
          options={[
            { value: "alone", label: "我自己" },
            { value: "friend", label: "带一位朋友" },
          ]}
          className="max-w-100"
        />
      </Row>
      <Row label="禁用一段">
        <SegmentedControl
          label="看哪种报表"
          options={[
            { value: "week", label: "按周" },
            { value: "month", label: "按月" },
            { value: "year", label: "按年", disabled: true },
          ]}
        />
      </Row>
      <Row label="全部禁用">
        <SegmentedControl label="不能切换" options={options(2)} disabled />
      </Row>
    </div>
  );
}
