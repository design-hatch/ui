import { type ReactNode, useState } from "react";
import { Splitter } from "@ui/desktop/splitter";

const SplitterPane = ({
  size,
  vertical = true,
  id,
  children,
}: {
  size?: number;
  vertical?: boolean;
  id?: string;
  children: ReactNode;
}) => (
  <div
    id={id}
    style={{ [vertical ? "width" : "height"]: size }}
    className={`flex items-center justify-center overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface text-ui-sm text-ui-text-secondary tabular-nums shadow-ui-sm ${size === undefined ? "min-h-0 min-w-0 flex-1" : "shrink-0"}`}
  >
    {children}
  </div>
);

export function SplitterDemo() {
  const [sidebar, setSidebar] = useState(208);
  const [inspector, setInspector] = useState(288);
  const [saved, setSaved] = useState<number>();
  const [height, setHeight] = useState(120);
  return (
    <>
      <div className="flex h-60 gap-3">
        <SplitterPane id="splitter-sidebar" size={sidebar}>
          {sidebar}（200 到 280）
        </SplitterPane>
        <Splitter
          label="侧边栏宽度"
          controls="splitter-sidebar"
          value={sidebar}
          min={200}
          max={280}
          defaultValue={208}
          onValueChange={setSidebar}
          onValueCommitted={setSaved}
        />
        <SplitterPane>{saved === undefined ? "还没拖过" : `存下来的宽度：${saved}`}</SplitterPane>
        <Splitter
          label="检查器宽度"
          controls="splitter-inspector"
          side="end"
          value={inspector}
          min={240}
          max={320}
          defaultValue={288}
          onValueChange={setInspector}
        />
        <SplitterPane id="splitter-inspector" size={inspector}>
          {inspector}（240 到 320）
        </SplitterPane>
      </div>
      <div className="flex h-80 w-120 flex-col gap-3">
        <SplitterPane id="splitter-top" size={height} vertical={false}>
          高 {height}
        </SplitterPane>
        <Splitter
          label="上半部分的高度"
          controls="splitter-top"
          orientation="horizontal"
          value={height}
          min={80}
          max={220}
          defaultValue={120}
          onValueChange={setHeight}
        />
        <SplitterPane>上下分</SplitterPane>
      </div>
    </>
  );
}
