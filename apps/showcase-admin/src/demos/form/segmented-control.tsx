import { Calendar, LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

const options = (...labels: string[]) => labels.map((label) => ({ value: label, label }));
const VIEWS = [
  { value: "list", label: "列表", icon: List },
  { value: "grid", label: "卡片", icon: LayoutGrid },
  { value: "calendar", label: "日历", icon: Calendar },
];

export function SegmentedControlDemo() {
  const [layout, setLayout] = useState("列表");
  const [unit, setUnit] = useState("日");
  const [span, setSpan] = useState("今天");
  const [view, setView] = useState("list");
  const [locked, setLocked] = useState("草稿");
  return (
    <>
      <Row label="2 到 4 段">
        <SegmentedControl
          aria-label="看法"
          options={options("列表", "看板")}
          value={layout}
          onValueChange={setLayout}
        />
        <SegmentedControl
          aria-label="时间单位"
          options={options("日", "周", "月")}
          value={unit}
          onValueChange={setUnit}
        />
        <SegmentedControl
          aria-label="时间范围"
          options={options("今天", "近 7 天", "近 30 天", "自定义")}
          value={span}
          onValueChange={setSpan}
        />
      </Row>
      <Row label="图标">
        <SegmentedControl
          aria-label="看法"
          iconOnly
          options={VIEWS}
          value={view}
          onValueChange={setView}
        />
        <SegmentedControl aria-label="看法" options={VIEWS} value={view} onValueChange={setView} />
      </Row>
      <Row label="禁用">
        <SegmentedControl
          aria-label="时间单位"
          options={[...options("日", "周"), { value: "年", label: "年", disabled: true }]}
          value={unit}
          onValueChange={setUnit}
        />
        <SegmentedControl
          aria-label="时间单位"
          options={options("日", "周", "月")}
          value="周"
          onValueChange={() => {}}
          disabled
        />
      </Row>
      <Row label="先判断再换">
        <SegmentedControl
          aria-label="状态"
          options={options("草稿", "已发布", "已归档")}
          value={locked}
          onValueChange={(next) =>
            next === "已归档" ? toast.error("没有权限归档") : setLocked(next)
          }
        />
      </Row>
      <Row label="在表单里">
        <FormItem label="统计单位" className="w-80">
          <SegmentedControl
            options={options("日", "周", "月")}
            value={unit}
            onValueChange={setUnit}
          />
        </FormItem>
      </Row>
    </>
  );
}
