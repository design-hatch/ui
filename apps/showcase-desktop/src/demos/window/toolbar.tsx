import {
  ArrowUpDown,
  Bold,
  Copy,
  Download,
  FolderInput,
  Image,
  Italic,
  LayoutGrid,
  Link,
  List,
  ListChecks,
  ListFilter,
  ListOrdered,
  PanelRight,
  Plus,
  Redo2,
  Strikethrough,
  Table,
  Trash2,
  Underline,
  Undo2,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MenuChoices, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { Popover } from "@/components/ui/popover";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { Splitter } from "@/components/ui/splitter";
import {
  EditorToolbar,
  SelectionToolbar,
  type ToolAnchor,
  Toolbar,
  type ToolbarTool,
} from "@/components/ui/toolbar";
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

const TOOLBAR_STYLES = [
  { value: "p", label: "正文" },
  { value: "h1", label: "标题 1" },
  { value: "h2", label: "标题 2" },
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
        count={128}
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
        action={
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

/** 选中 2 项起换成批量操作 */
function ToolbarSelect() {
  const [count, setCount] = useState(0);
  return (
    <div className="flex w-180 max-w-full flex-col gap-3">
      {count > 1 ? (
        <SelectionToolbar
          title="收件箱"
          count={count}
          onClear={() => setCount(0)}
          tools={TOOLBAR_BATCH}
          action={
            <Button size="lg" variant="danger" icon={Trash2}>
              删除
            </Button>
          }
        />
      ) : (
        <ToolbarBrowse />
      )}
      <div className="flex items-center gap-3 rounded-ui-xl bg-ui-bg-surface p-4 shadow-ui-sm">
        <Button variant="secondary" onClick={() => setCount(count + 1)}>
          再选一项
        </Button>
        <span className="text-ui-sm text-ui-text-secondary">选中 {count} 项</span>
      </div>
    </div>
  );
}

function ToolbarEditor({ faded }: { faded?: boolean }) {
  const [style, setStyle] = useState<(typeof TOOLBAR_STYLES)[number]["value"]>("p");
  const [on, setOn] = useState<ReadonlySet<string>>(new Set(["bold"]));
  const [steps, setSteps] = useState(2);
  const toggle = (key: string, icon: ToolbarTool["icon"], label: string): ToolbarTool => ({
    key,
    icon,
    label,
    selected: on.has(key),
    onSelect: () => {
      const next = new Set(on);
      if (!next.delete(key)) next.add(key);
      setOn(next);
    },
  });
  return (
    <EditorToolbar
      faded={faded}
      groups={[
        {
          key: "history",
          tools: [
            {
              key: "undo",
              icon: Undo2,
              label: "撤销",
              shortcut: "mod+z",
              disabled: steps === 0,
              onSelect: () => setSteps(steps - 1),
            },
            {
              key: "redo",
              icon: Redo2,
              label: "重做",
              shortcut: "mod+shift+z",
              disabled: steps === 2,
              onSelect: () => setSteps(steps + 1),
            },
          ],
        },
        {
          key: "style",
          content: (
            <SelectField
              label="段落样式"
              labelHidden
              className="w-28"
              options={TOOLBAR_STYLES}
              value={style}
              onValueChange={setStyle}
            />
          ),
        },
        {
          key: "text",
          tools: [
            { ...toggle("bold", Bold, "加粗"), shortcut: "mod+b" },
            { ...toggle("italic", Italic, "斜体"), shortcut: "mod+i" },
            { ...toggle("underline", Underline, "下划线"), shortcut: "mod+u" },
            toggle("strike", Strikethrough, "删除线"),
          ],
        },
        {
          key: "list",
          tools: [
            toggle("bullet", List, "无序列表"),
            toggle("ordered", ListOrdered, "有序列表"),
            toggle("todo", ListChecks, "待办"),
          ],
        },
        {
          key: "insert",
          tools: [
            { key: "link", icon: Link, label: "链接" },
            { key: "image", icon: Image, label: "图片" },
            { key: "table", icon: Table, label: "表格" },
          ],
        },
      ]}
      more={
        <>
          <MenuItem>插入分割线</MenuItem>
          <MenuDivider />
          <MenuItem>清除格式</MenuItem>
        </>
      }
    />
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
            count="3 项没开始"
            views={
              <SegmentedControl
                on="page"
                label="范围"
                options={TOOLBAR_SPANS}
                value={span}
                onValueChange={setSpan}
              />
            }
            tools={[{ key: "filter", icon: ListFilter, label: "筛选", disabled: true }]}
          />
        </div>
      </Row>
      <Row label="只有标题">
        <div className="w-180 max-w-full">
          <Toolbar title="偏好设置" />
        </div>
      </Row>
      <Row label="批量操作">
        <div className="w-180 max-w-full">
          <SelectionToolbar
            title="收件箱"
            count={3}
            onClear={() => {}}
            tools={TOOLBAR_BATCH}
            action={
              <Button size="lg" variant="danger" icon={Trash2}>
                删除
              </Button>
            }
          />
        </div>
      </Row>
      <Row label="选中后换上">
        <ToolbarSelect />
      </Row>
      <Row label="编辑">
        <ToolbarResizable>
          <ToolbarEditor />
        </ToolbarResizable>
      </Row>
      <Row label="停用后变淡">
        <div className="w-180 max-w-full">
          <ToolbarEditor faded />
        </div>
      </Row>
    </>
  );
}
