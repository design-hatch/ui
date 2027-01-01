import { FileText, Presentation, Sheet } from "lucide-react";
import { useState } from "react";
import { PickList, type PickListItem } from "../../components/pick-list";
import { Row } from "../../row";

const FILES: readonly PickListItem[] = [
  { key: "plan", icon: FileText, name: "项目计划.docx", detail: "刚刚改过" },
  { key: "budget", icon: Sheet, name: "第三季度市场部与设计部联合活动预算.xlsx", detail: "昨天" },
  { key: "review", icon: Presentation, name: "季度汇报.pptx" },
];

const PLAIN: readonly PickListItem[] = [
  { key: "history", name: "浏览记录" },
  { key: "cache", name: "缓存的图片和文件", detail: "320 MB" },
];

function Picking({
  items,
  label,
  start,
}: {
  items: readonly PickListItem[];
  label: string;
  start: readonly string[];
}) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set(start));
  return (
    <div className="w-90 max-w-full rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
      <PickList items={items} label={label} picked={picked} onPickedChange={setPicked} />
    </div>
  );
}

export function PickListDemo() {
  return (
    <>
      <Row label="文件">
        <Picking items={FILES} label="要保存哪几份" start={["plan", "budget"]} />
      </Row>
      <Row label="没有图标">
        <Picking items={PLAIN} label="要清除哪些" start={["cache"]} />
      </Row>
    </>
  );
}
