import { Folder, House } from "lucide-react";
import { useState } from "react";
import { Breadcrumb } from "@ui/desktop/breadcrumb";
import { Button } from "@ui/desktop/button";
import { Row } from "../../row";

const BREADCRUMB_PATH = ["全部文件", "项目资料", "街角市集", "会议记录", "第一季度", "一月"];
const BREADCRUMB_LONG = [
  "全部文件",
  "一个名字特别特别长的文件夹，长到一行怎么也放不下，只好截断",
  "照片",
];

export function BreadcrumbDemo() {
  const [depth, setDepth] = useState(BREADCRUMB_PATH.length);
  const crumbs = (names: string[], open?: (depth: number) => void) =>
    names.map((label, index) => ({
      label,
      icon: index === 0 ? House : undefined,
      onSelect: () => open?.(index + 1),
    }));
  return (
    <>
      <Row label="全部显示">
        <Breadcrumb items={crumbs(BREADCRUMB_PATH.slice(0, 3))} />
      </Row>
      <Row label="中间收起">
        <Breadcrumb items={crumbs(BREADCRUMB_PATH.slice(0, 5))} />
      </Row>
      <Row label="走一遍">
        <Breadcrumb items={crumbs(BREADCRUMB_PATH.slice(0, depth), setDepth)} />
        <Button
          size="sm"
          variant="secondary"
          disabled={depth === BREADCRUMB_PATH.length}
          onClick={() => setDepth(depth + 1)}
        >
          再进一级
        </Button>
      </Row>
      <Row label="放不下">
        {["w-80", "w-56", "w-40"].map((width) => (
          <div
            key={width}
            className={`${width} rounded-ui-md bg-ui-bg-surface ground-ui-surface p-2`}
          >
            <Breadcrumb items={crumbs(BREADCRUMB_PATH.slice(0, 4))} />
          </div>
        ))}
      </Row>
      <Row label="名字很长">
        <div className="w-80 rounded-ui-md bg-ui-bg-surface ground-ui-surface p-2">
          <Breadcrumb items={crumbs(BREADCRUMB_LONG)} />
        </div>
        <Breadcrumb
          items={[
            { label: "没有上一级、只是分类", icon: Folder },
            { label: BREADCRUMB_LONG[1] ?? "" },
          ]}
        />
      </Row>
    </>
  );
}
