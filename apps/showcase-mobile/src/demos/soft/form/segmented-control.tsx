import { useState } from "react";
import { SegmentedControl } from "@ui/mobile-soft/segmented-control";
import { GridIcon, ListIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const items = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    value: String(index + 1),
    label: `选项 ${index + 1}`,
  }));

export function SegmentedControlDemo() {
  const [view, setView] = useState<"list" | "grid">("list");
  const [three, setThree] = useState("1");
  const [four, setFour] = useState("1");
  return (
    <Section title="分段控件">
      <SegmentedControl
        items={[
          { value: "list", label: "列表", icon: ListIcon },
          { value: "grid", label: "宫格", icon: GridIcon },
        ]}
        value={view}
        onValueChange={setView}
      />
      <SegmentedControl items={items(3)} value={three} onValueChange={setThree} />
      <SegmentedControl items={items(4)} value={four} onValueChange={setFour} />
      <SegmentedControl
        items={[
          { value: "1", label: "选项 1" },
          { value: "2", label: "选项 2" },
          { value: "3", label: "禁用", disabled: true },
        ]}
        value={three === "3" ? "1" : three}
        onValueChange={setThree}
      />
    </Section>
  );
}
