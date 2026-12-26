import { Columns3, Ellipsis, Plus, RefreshCw, Rows3, SlidersHorizontal } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { BulkActionBar } from "@/components/ui/bulk-action-bar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  MenuCheck,
  MenuChoices,
  MenuDivider,
  MenuItem,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { SelectField } from "@/components/ui/select-field";
import { StatusDot } from "@/components/ui/status-dot";
import { Table, type TableColumn, type TableSort } from "@/components/ui/table";
import {
  ActionsCell,
  DateCell,
  NameCell,
  NumberCell,
  PersonCell,
} from "@/components/ui/table-cells";
import { TableToolbar } from "@/components/ui/table-toolbar";
import { toast } from "@/components/ui/toast";
import {
  type Content,
  DEPARTMENTS,
  formatAmount,
  STATUS_TONES,
  type ContentStatus,
} from "../samples/content";
import { NewCategoryDialog } from "./new-category-dialog";

const ALL = "all";
const withAll = (labels: readonly string[]) => [
  { value: ALL, label: "全部" },
  ...labels.map((label) => ({ value: label, label })),
];
const STATUSES = withAll(Object.keys(STATUS_TONES));
const DEPARTMENT_OPTIONS = withAll(DEPARTMENTS);

const DENSITIES = [
  { value: "sm", label: "紧凑" },
  { value: "md", label: "默认" },
  { value: "lg", label: "宽松" },
] as const;
type Density = (typeof DENSITIES)[number]["value"];

const TITLES: Partial<Record<string, string>> = {
  status: "状态",
  owner: "负责人",
  department: "部门",
  amount: "金额",
  updated: "更新时间",
};

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export type ContentListProps = {
  contents: readonly Content[];
  sort?: TableSort;
  /** 打开时已经勾选的几条 */
  selected?: readonly string[];
  /** 打开时就弹出“新建分类” */
  creating?: boolean;
};

/** 内容列表：搜索、筛选、排序、翻页、勾选和批量删除都能走一遍，数据只在这一页里变 */
export function ContentList({
  contents,
  sort: firstSort,
  selected: firstSelected = [],
  creating: firstCreating = false,
}: ContentListProps) {
  const [items, setItems] = useState(contents);
  const [query, setQuery] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState(ALL);
  const [department, setDepartment] = useState(ALL);
  const [sort, setSort] = useState(firstSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [density, setDensity] = useState<Density>("md");
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(firstSelected));
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(firstCreating);
  /** 正在确认删除的几条 */
  const [deleting, setDeleting] = useState<readonly Content[]>([]);
  const [confirming, setConfirming] = useState(false);
  const table = useRef<HTMLTableElement>(null);

  const found = items.filter(
    (item) =>
      (status === ALL || item.status === status) &&
      (department === ALL || item.department === department) &&
      (item.name.includes(keyword) || item.id.toLowerCase().includes(keyword.toLowerCase())),
  );
  const sorted = sort ? found.toSorted(comparer(sort)) : found;
  const pageCount = Math.max(1, Math.ceil(found.length / pageSize));
  const current = Math.min(page, pageCount);
  const rows = sorted.slice((current - 1) * pageSize, current * pageSize);
  const all = selected.size > pageSize && selected.size === found.length;

  /** 换了条件就回到第 1 页，勾选也清掉，免得删到看不见的 */
  const refilter = <Value,>(set: (value: Value) => void) => {
    return (value: Value) => {
      set(value);
      setPage(1);
      setSelected(new Set());
    };
  };
  const clearFilters = () => {
    setQuery("");
    setKeyword("");
    setStatus(ALL);
    setDepartment(ALL);
    setPage(1);
  };
  const refresh = async () => {
    setLoading(true);
    await wait(1200);
    setLoading(false);
  };
  const askDelete = (targets: readonly Content[]) => {
    setDeleting(targets);
    setConfirming(true);
  };
  const remove = async () => {
    await wait(1000);
    const ids = new Set(deleting.map(({ id }) => id));
    setItems((before) => before.filter(({ id }) => !ids.has(id)));
    setSelected((before) => new Set([...before].filter((id) => !ids.has(id))));
    toast.success(`已删除 ${ids.size} 项`);
  };
  const toggleStatus = (item: Content) => {
    const next: ContentStatus = item.status === "停用" ? "启用" : "停用";
    setItems((before) =>
      before.map((other) => (other.id === item.id ? { ...other, status: next } : other)),
    );
    toast.success(`已${next}“${item.name}”`);
  };

  const columns: TableColumn<Content>[] = [
    {
      key: "name",
      title: "名称",
      sortable: true,
      render: ({ name }) => <NameCell>{name}</NameCell>,
    },
    {
      key: "status",
      title: "状态",
      width: 104,
      render: ({ status }) => <StatusDot tone={STATUS_TONES[status]}>{status}</StatusDot>,
    },
    {
      key: "owner",
      title: "负责人",
      width: 128,
      render: ({ owner }) => <PersonCell name={owner} />,
    },
    { key: "department", title: "部门", width: 104, render: ({ department }) => department },
    {
      key: "amount",
      title: "金额",
      width: 128,
      align: "right",
      sortable: true,
      render: ({ amount }) => <NumberCell>{formatAmount(amount)}</NumberCell>,
    },
    {
      key: "updated",
      title: "更新时间",
      width: 168,
      sortable: true,
      render: ({ updated }) => <DateCell>{updated}</DateCell>,
    },
    {
      key: "actions",
      title: "操作",
      width: 172,
      render: (item) => (
        <ActionsCell>
          <Button variant="ghost" size="sm" flush onClick={() => toast.text("这里还没做")}>
            编辑
          </Button>
          <Button variant="ghost" size="sm" flush onClick={() => toggleStatus(item)}>
            {item.status === "停用" ? "启用" : "停用"}
          </Button>
          <DropdownMenu
            align="end"
            trigger={
              <IconButton
                icon={Ellipsis}
                label={`${item.name}的更多操作`}
                size="sm"
                tooltip={false}
              />
            }
          >
            <MenuItem onSelect={() => toast.text("这里还没做")}>复制</MenuItem>
            <MenuItem onSelect={() => toast.text("这里还没做")}>移动到</MenuItem>
            <MenuDivider />
            <MenuItem danger onSelect={() => askDelete([item])}>
              删除
            </MenuItem>
          </DropdownMenu>
        </ActionsCell>
      ),
    },
  ];

  let empty: ReactNode;
  if (items.length === 0)
    empty = (
      <EmptyState
        action={
          <Button icon={Plus} onClick={() => setCreating(true)}>
            新建
          </Button>
        }
      />
    );
  else if (rows.length === 0)
    empty = (
      <EmptyState
        type="noresult"
        action={
          <Button variant="outline" onClick={clearFilters}>
            清空筛选
          </Button>
        }
      />
    );

  return (
    <>
      <PageHeader
        type="list"
        title="全部内容"
        actions={
          <>
            <Button variant="outline">导入</Button>
            <Button variant="outline">导出</Button>
            <Button icon={Plus} onClick={() => setCreating(true)}>
              新建
            </Button>
          </>
        }
      />
      <TableToolbar
        actions={
          <>
            <IconButton icon={RefreshCw} label="刷新" onClick={refresh} />
            <DropdownMenu align="end" trigger={<IconButton icon={Rows3} label="行高" />}>
              <MenuChoices options={DENSITIES} value={density} onValueChange={setDensity} />
            </DropdownMenu>
            <DropdownMenu align="end" trigger={<IconButton icon={Columns3} label="列设置" />}>
              {Object.entries(TITLES).map(([key, title]) => (
                <MenuCheck
                  key={key}
                  checked={!hidden.has(key)}
                  onCheckedChange={(shown) => {
                    const next = new Set(hidden);
                    if (shown) next.delete(key);
                    else next.add(key);
                    setHidden(next);
                  }}
                >
                  {title}
                </MenuCheck>
              ))}
            </DropdownMenu>
          </>
        }
      >
        <SearchField
          placeholder="搜索名称或编号"
          value={query}
          onValueChange={setQuery}
          onSearch={refilter(setKeyword)}
          className="w-60"
        />
        <SelectField
          prefix="状态"
          options={STATUSES}
          value={status}
          onValueChange={refilter(setStatus)}
          className="w-34"
        />
        <SelectField
          prefix="部门"
          options={DEPARTMENT_OPTIONS}
          value={department}
          onValueChange={refilter(setDepartment)}
          className="w-34"
        />
        {/* 日期范围要用第二批的日期面板，做好再放进来 */}
        <Button variant="outline" icon={SlidersHorizontal} onClick={() => toast.text("这里还没做")}>
          更多筛选
        </Button>
      </TableToolbar>
      <Table
        ref={table}
        label="内容列表"
        columns={columns.filter(({ key }) => !hidden.has(key))}
        rows={rows}
        rowKey={({ id }) => id}
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        selection={{ selected, onChange: setSelected, rowLabel: ({ name }) => name }}
        density={density}
        scrollKey={[
          current,
          pageSize,
          keyword,
          status,
          department,
          sort?.key,
          sort?.direction,
        ].join()}
        loading={loading}
        empty={empty}
        className="flex-1"
      />
      <div className="relative shrink-0 border-t border-ui-border-default px-6 py-3">
        <BulkActionBar
          count={selected.size}
          total={found.length}
          all={all}
          onSelectAll={() => setSelected(new Set(found.map(({ id }) => id)))}
          onSelectPage={() => setSelected(new Set(rows.map(({ id }) => id)))}
          onClear={() => setSelected(new Set())}
          className="absolute bottom-[calc(100%+17px)] left-1/2 z-20 -translate-x-1/2"
        >
          <Button variant="outline" size="sm">
            修改状态
          </Button>
          <Button variant="outline" size="sm">
            移动
          </Button>
          <Button variant="outline" size="sm">
            导出
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => askDelete(items.filter(({ id }) => selected.has(id)))}
          >
            删除
          </Button>
        </BulkActionBar>
        <Pagination
          page={current}
          onPageChange={setPage}
          total={found.length}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        type="danger"
        title={
          deleting.length === 1
            ? `删除“${deleting[0]?.name}”？`
            : `删除 ${deleting.length.toLocaleString("en-US")} 项内容？`
        }
        description="删除后不能恢复，引用它们的报表也会失效。"
        confirmLabel="删除"
        onConfirm={remove}
        focusAfterConfirm={table}
      />
      <NewCategoryDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}

const comparer = ({ key, direction }: TableSort) => {
  const sign = direction === "asc" ? 1 : -1;
  return (a: Content, b: Content) => {
    if (key === "amount") return (a.amount - b.amount) * sign;
    if (key === "updated") return a.updated.localeCompare(b.updated) * sign;
    return a.name.localeCompare(b.name, "zh-CN", { numeric: true }) * sign;
  };
};
