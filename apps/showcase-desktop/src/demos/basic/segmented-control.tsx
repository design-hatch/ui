import {
  LayoutGrid,
  List,
  Moon,
  Sun,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
} from "lucide-react";
import { useState } from "react";
import { SegmentedControl, type SegmentOption } from "@ui/desktop/segmented-control";
import { Row } from "../../row";

const SEGMENTED_OPTIONS = ["选项 1", "选项 2", "选项 3", "选项 4"].map((label, index) => ({
  value: `${index}`,
  label,
}));
const SEGMENTED_ALIGNS: SegmentOption[] = [
  { value: "start", label: "左对齐", icon: TextAlignStart },
  { value: "center", label: "居中", icon: TextAlignCenter },
  { value: "end", label: "右对齐", icon: TextAlignEnd },
];
const SEGMENTED_VIEWS: SegmentOption[] = [
  { value: "list", label: "列表", icon: List },
  { value: "grid", label: "宫格", icon: LayoutGrid },
];

export function SegmentedControlDemo() {
  const [align, setAlign] = useState<string | null>(null);
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        <Row label="卡片里">
          {[2, 3, 4].map((count) => (
            <SegmentedControl
              key={count}
              label={`${count} 段`}
              options={SEGMENTED_OPTIONS.slice(0, count)}
            />
          ))}
        </Row>
        <Row label="带图标">
          <SegmentedControl
            label="外观"
            options={[
              { value: "light", label: "浅色", icon: Sun },
              { value: "dark", label: "深色", icon: Moon },
            ]}
          />
          <SegmentedControl label="对齐" options={SEGMENTED_ALIGNS} iconOnly />
        </Row>
        <Row label="禁用">
          <SegmentedControl label="整个禁用" options={SEGMENTED_OPTIONS.slice(0, 3)} disabled />
          <SegmentedControl
            label="一段禁用"
            options={SEGMENTED_OPTIONS.slice(0, 3).map((option, index) => ({
              ...option,
              disabled: index === 1,
            }))}
          />
          <fieldset disabled>
            <SegmentedControl label="整张表单禁用" options={SEGMENTED_OPTIONS.slice(0, 3)} />
          </fieldset>
        </Row>
        <Row label="占满一行">
          <SegmentedControl label="对齐" className="w-60" options={SEGMENTED_ALIGNS} iconOnly />
          <SegmentedControl
            label="放不下时"
            className="w-60"
            options={["按修改时间", "按文件名称", "Modified date"].map((label) => ({
              value: label,
              label,
            }))}
          />
        </Row>
        <Row label="几个不一样">
          <SegmentedControl
            label="对齐"
            options={SEGMENTED_ALIGNS}
            value={align}
            onValueChange={setAlign}
            iconOnly
          />
          <button
            type="button"
            className="text-ui-sm text-ui-text-secondary hover:underline"
            onClick={() => setAlign(null)}
          >
            换回都不选中
          </button>
        </Row>
        <Row label="不改 value">
          <SegmentedControl
            label="点了不会动"
            options={SEGMENTED_OPTIONS.slice(0, 3)}
            value="0"
            onValueChange={() => {}}
          />
        </Row>
      </div>
      <Row label="窗口底色上">
        {[2, 3, 4].map((count) => (
          <SegmentedControl
            key={count}
            variant="elevated"
            label={`${count} 段`}
            options={SEGMENTED_OPTIONS.slice(0, count)}
          />
        ))}
      </Row>
      <Row label="只有图标">
        <SegmentedControl variant="elevated" label="视图" options={SEGMENTED_VIEWS} iconOnly />
        <SegmentedControl variant="elevated" label="视图" options={SEGMENTED_VIEWS} />
        <SegmentedControl variant="elevated" label="禁用" options={SEGMENTED_VIEWS} disabled />
      </Row>
    </>
  );
}
