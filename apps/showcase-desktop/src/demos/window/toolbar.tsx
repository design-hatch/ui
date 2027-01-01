import {
  ArrowUpDown,
  Copy,
  Download,
  FolderInput,
  LayoutGrid,
  List,
  ListFilter,
  PanelRight,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@ui/desktop/button";
import { Checkbox } from "@ui/desktop/checkbox";
import { MenuChoices } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { Popover } from "@ui/desktop/popover";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { Splitter } from "@ui/desktop/splitter";
import { type ToolAnchor, Toolbar, type ToolbarTool } from "@ui/desktop/toolbar";
import { Row } from "../../row";

const TOOLBAR_VIEWS = [
  { value: "list", label: "列表", icon: List },
  { value: "grid", label: "宫格", icon: LayoutGrid },
] as const;

const TOOLBAR_SORTS = [
  { value: "date", label: "修改时间" },
  { value: "name", label: "名称" },
  { value: "size", label: "大小" },
] as const;

const TOOLBAR_SPANS = [
  { value: "day", label: "今天" },
  { value: "week", label: "这周" },
  { value: "all", label: "全部" },
] as const;

/** 拖右边的分栏条改宽度，看工具一个个收进“更多” */
function ToolbarResizable({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState(720);
  return (
    <div className="flex min-h-12 max-w-full gap-3">
      <div style={{ width }} className="min-w-0">
        {children}
      </div>
      <Splitter
        label="宽度"
        value={width}
        min={80}
        max={760}
        defaultValue={720}
        onValueChange={setWidth}
      />
      <span className="self-center text-ui-xs text-ui-text-tertiary tabular-nums">宽 {width}</span>
    </div>
  );
}

function ToolbarBrowse({ title = "全部项目" }: { title?: string }) {
  const [view, setView] = useState("list");
  const [sort, setSort] = useState<(typeof TOOLBAR_SORTS)[number]["value"]>("date");
  const [inspector, setInspector] = useState(false);
  const [filterAt, setFilterAt] = useState<ToolAnchor | null>(null);
  const [shared, setShared] = useState(false);
  return (
    <>
      <Toolbar
        title={title}
        badge={128}
        tools={[
          {
            key: "filter",
            icon: ListFilter,
            label: "筛选",
            selected: shared || undefined,
            onSelect: setFilterAt,
          },
          {
            key: "sort",
            icon: ArrowUpDown,
            label: "排序",
            menu: (
              <MenuChoices
                title="排序方式"
                options={TOOLBAR_SORTS}
                value={sort}
                onValueChange={setSort}
              />
            ),
          },
          ...TOOLBAR_VIEWS.map(({ value, label, icon }) => ({
            key: value,
            icon,
            label,
            selected: view === value,
            onSelect: () => setView(value),
          })),
          {
            key: "inspector",
            icon: PanelRight,
            label: "检查器",
            shortcut: "mod+alt+i",
            selected: inspector,
            onSelect: () => setInspector(!inspector),
            pinned: true,
          },
        ]}
        actions={
          <Button size="lg" icon={Plus}>
            新建
          </Button>
        }
      />
      <Popover
        title="筛选"
        anchor={filterAt}
        open={filterAt !== null}
        onOpenChange={(open) => !open && setFilterAt(null)}
      >
        <Checkbox checked={shared} onCheckedChange={setShared}>
          只看共享给我的
        </Checkbox>
      </Popover>
    </>
  );
}

const TOOLBAR_BATCH: readonly ToolbarTool[] = [
  { key: "move", icon: FolderInput, label: "移动到" },
  { key: "copy", icon: Copy, label: "复制", shortcut: "mod+c" },
  { key: "export", icon: Download, label: "导出" },
];

/** 选中几项以后换上的一条，用 Toolbar 拼：叉放 leading，写着选了几项的放 title */
function ToolbarBatch({ count, onClear }: { count: number; onClear: () => void }) {
  return (
    <Toolbar
      leading={
        <IconButton icon={X} label="取消选择" variant="elevated" size="lg" onClick={onClear} />
      }
      title={
        <>
          <h3 className="sr-only">收件箱</h3>
          <span role="status">已选 {count} 项</span>
        </>
      }
      classNames={{ title: "truncate text-ui-3xl font-ui-bold text-ui-text-primary" }}
      tools={TOOLBAR_BATCH}
      actions={
        <Button size="lg" variant="danger" icon={Trash2}>
          删除
        </Button>
      }
    />
  );
}

/** 选中 2 项起换成批量操作 */
function ToolbarSelect() {
  const [count, setCount] = useState(0);
  return (
    <div className="flex w-180 max-w-full flex-col gap-3">
      {count > 1 ? <ToolbarBatch count={count} onClear={() => setCount(0)} /> : <ToolbarBrowse />}
      <div className="flex items-center gap-3 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
        <Button variant="secondary" onClick={() => setCount(count + 1)}>
          再选一项
        </Button>
        <span className="text-ui-sm text-ui-text-secondary">选中 {count} 项</span>
      </div>
    </div>
  );
}

export function ToolbarDemo() {
  const [span, setSpan] = useState<(typeof TOOLBAR_SPANS)[number]["value"]>("week");
  return (
    <>
      <Row label="浏览">
        <ToolbarResizable>
          <ToolbarBrowse />
        </ToolbarResizable>
      </Row>
      <Row label="标题很长">
        <ToolbarResizable>
          <ToolbarBrowse title="第三季度市场部与设计部联合推进的线下活动复盘和下一步安排" />
        </ToolbarResizable>
      </Row>
      <Row label="带分段">
        <div className="w-180 max-w-full">
          <Toolbar
            title="日程"
            badge="3 项没开始"
            tools={[{ key: "filter", icon: ListFilter, label: "筛选", disabled: true }]}
          >
            <SegmentedControl
              variant="elevated"
              label="范围"
              options={TOOLBAR_SPANS}
              value={span}
              onValueChange={setSpan}
            />
          </Toolbar>
        </div>
      </Row>
      <Row label="只有标题">
        <div className="w-180 max-w-full">
          <Toolbar title="偏好设置" />
        </div>
      </Row>
      <Row label="批量操作">
        <div className="w-180 max-w-full">
          <ToolbarBatch count={3} onClear={() => {}} />
        </div>
      </Row>
      <Row label="选中后换上">
        <ToolbarSelect />
      </Row>
    </>
  );
}
