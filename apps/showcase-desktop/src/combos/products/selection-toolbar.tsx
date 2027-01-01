import { Copy, Download, FolderInput, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { Toolbar, type ToolbarTool } from "@ui/desktop/toolbar";
import { SelectionToolbar } from "../../components/selection-toolbar";
import { Row } from "../../row";

const TOOLS: readonly ToolbarTool[] = [
  { key: "move", icon: FolderInput, label: "移动到" },
  { key: "copy", icon: Copy, label: "复制", shortcut: "mod+c" },
  { key: "export", icon: Download, label: "导出" },
];

const Batch = ({ count, onClear }: { count: number; onClear: () => void }) => (
  <SelectionToolbar
    title="收件箱"
    count={count}
    onClear={onClear}
    tools={TOOLS}
    actions={
      <Button size="lg" variant="danger" icon={Trash2}>
        删除
      </Button>
    }
  />
);

/** 选中 2 项起换掉平时的标题行 */
function Swap() {
  const [count, setCount] = useState(0);
  return (
    <div className="flex w-180 max-w-full flex-col gap-3">
      {count > 1 ? (
        <Batch count={count} onClear={() => setCount(0)} />
      ) : (
        <Toolbar title="收件箱" badge="128" />
      )}
      <div className="flex items-center gap-3 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
        <Button variant="secondary" onClick={() => setCount(count + 1)}>
          再选一项
        </Button>
        <span className="text-ui-sm text-ui-text-secondary">选中 {count} 项</span>
      </div>
    </div>
  );
}

export function SelectionToolbarDemo() {
  return (
    <>
      <Row label="选了 3 项">
        <div className="w-180 max-w-full">
          <Batch count={3} onClear={() => {}} />
        </div>
      </Row>
      <Row label="选了很多">
        <div className="w-180 max-w-full">
          <Batch count={1280} onClear={() => {}} />
        </div>
      </Row>
      <Row label="选中后换上">
        <Swap />
      </Row>
    </>
  );
}
