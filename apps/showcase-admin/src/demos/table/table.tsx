import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { Checkbox } from "@ui/admin/checkbox";
import { IconButton } from "@ui/admin/icon-button";
import { Pagination } from "@ui/admin/pagination";
import { SelectField } from "@ui/admin/select-field";
import { StatusDot } from "@ui/admin/status-dot";
import { Table, type TableColumn, type TableProps, type TableSort } from "@ui/admin/table";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { ActionsCell, DateCell, EditCell, NameCell, NumberCell } from "@ui/admin/table-cells";
import { TextField } from "@ui/admin/text-field";
import { toast } from "@ui/admin/toast";
import { HeaderMenu } from "../../components/header-menu";
import { PersonCell } from "../../components/person-cell";
import { LoadFailed, NoContent, NoResult } from "../../components/page-states";
import {
  type Content,
  CONTENTS,
  type ContentStatus,
  DEPARTMENTS,
  formatAmount,
  STATUS_TONES,
} from "../../samples/content";
import { Row } from "../../row";

const COLUMNS: readonly TableColumn<Content>[] = [
  { key: "name", title: "名称", render: ({ name }) => <NameCell>{name}</NameCell> },
  {
    key: "status",
    title: "状态",
    width: 104,
    render: ({ status }) => <StatusDot tone={STATUS_TONES[status]}>{status}</StatusDot>,
  },
  { key: "owner", title: "负责人", width: 120, render: ({ owner }) => <PersonCell name={owner} /> },
  { key: "note", title: "备注", width: 104, help: "由负责人填写", render: () => null },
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
];

const STATES = [
  { value: "ready", label: "普通" },
  { value: "loading", label: "加载中" },
  { value: "empty", label: "没有数据" },
  { value: "noresult", label: "没有结果" },
  { value: "error", label: "加载失败" },
] as const;
const DENSITIES = [
  { value: "sm", label: "紧凑" },
  { value: "md", label: "默认" },
  { value: "lg", label: "宽松" },
] as const;

const EMPTY = {
  empty: <NoContent actions={<Button>新建</Button>} />,
  noresult: <NoResult actions={<Button variant="outline">清空筛选</Button>} />,
  error: <LoadFailed actions={<Button variant="outline">重试</Button>} />,
};

export function TableDemo() {
  const [state, setState] = useState<(typeof STATES)[number]["value"]>("ready");
  const [density, setDensity] = useState<(typeof DENSITIES)[number]["value"]>("md");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["A-1025"]));
  const [sort, setSort] = useState<TableSort | undefined>({ key: "updated", direction: "desc" });
  const [page, setPage] = useState(1);
  const sign = sort?.direction === "asc" ? 1 : -1;
  const rows = CONTENTS.slice((page - 1) * 6, page * 6).toSorted((a, b) =>
    sort?.key === "amount"
      ? (a.amount - b.amount) * sign
      : sort
        ? a.updated.localeCompare(b.updated) * sign
        : 0,
  );
  const shown = {
    loading: state === "loading",
    empty: state === "ready" || state === "loading" ? undefined : EMPTY[state],
  };
  return (
    <>
      <Row label="换个样子">
        <SelectField
          label="内容"
          options={STATES}
          value={state}
          onValueChange={setState}
          className="w-40"
        />
        <SelectField
          label="行高"
          options={DENSITIES}
          value={density}
          onValueChange={setDensity}
          className="w-36"
        />
      </Row>
      <Table
        variant="outline"
        label="内容"
        columns={COLUMNS}
        rows={rows}
        rowKey={({ id }) => id}
        rowState={({ status }) =>
          status === "停用" ? "disabled" : status === "待处理" ? "error" : "default"
        }
        density={density}
        sort={sort}
        onSortChange={setSort}
        selection={{ selected, onChange: setSelected, rowLabel: ({ name }) => name }}
        {...shown}
        footer={<Pagination page={page} onPageChange={setPage} total={1284} pageSize={6} />}
      />
      <Pinned {...shown} />
      <InCard />
      <Expandable />
      <Tree />
      <RowEditing />
      <Matrix />
      <Editable />
    </>
  );
}

const title = (text: string) => (
  <h3 className="pt-4 text-ui-md font-ui-semibold text-ui-text-primary">{text}</h3>
);
const rowKey = ({ id }: Content) => id;
const rowLabel = ({ name }: Content) => name;
const pick = (...keys: string[]) => COLUMNS.filter(({ key }) => keys.includes(key));
const text = (key: "id" | "department", name: string, width: number): TableColumn<Content> => ({
  key,
  title: name,
  width,
  render: (row) => row[key],
});

/** 固定列和合计：名称、操作固定，中间横向滚动 */
function Pinned(shown: Pick<TableProps<Content>, "loading" | "empty">) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["A-1025"]));
  const [sort, setSort] = useState<TableSort>();
  const rows = CONTENTS.slice(0, 12);
  const [name, ...rest] = COLUMNS;
  const columns: readonly TableColumn<Content>[] = [
    ...(name ? [{ ...name, width: 232, pin: "left" as const, summary: "合计" }] : []),
    text("id", "编号", 120),
    ...rest.map((column) => ({
      ...column,
      width: (column.width ?? 0) + 60,
      sortable: column.key !== "note",
      summary:
        column.key === "amount" ? (
          <NumberCell>{formatAmount(rows.reduce((sum, { amount }) => sum + amount, 0))}</NumberCell>
        ) : undefined,
      menu: (
        <HeaderMenu
          title={column.title}
          sort={sort?.key === column.key ? sort.direction : undefined}
          onSortChange={(direction) => setSort({ key: column.key, direction })}
        />
      ),
    })),
    text("department", "部门", 160),
    {
      key: "actions",
      title: "操作",
      width: 148,
      pin: "right",
      render: () => (
        <ActionsCell>
          <Button variant="ghost" size="sm">
            编辑
          </Button>
          <Button variant="ghost" size="sm">
            停用
          </Button>
          <IconButton icon={Ellipsis} label="更多操作" size="sm" />
        </ActionsCell>
      ),
    },
  ];
  return (
    <>
      {title("固定列、合计")}
      <Table
        variant="outline"
        label="固定列的表格"
        className="h-100"
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        rowState={({ status }) =>
          status === "停用" ? "disabled" : status === "待处理" ? "error" : "default"
        }
        sort={sort}
        onSortChange={setSort}
        selection={{ selected, onChange: setSelected, rowLabel }}
        {...shown}
      />
    </>
  );
}

/** 放在卡片里：没有线框，正看着的那一条是选中的底色。名称最窄 120，再窄才横向滚动 */
function InCard() {
  const [current, setCurrent] = useState("A-1024");
  return (
    <>
      {title("放在卡片里，标出正在看的")}
      <Card title="最近更新" className="max-w-180">
        <Table
          variant="plain"
          label="最近更新"
          columns={[
            {
              key: "name",
              title: "名称",
              minWidth: 120,
              render: ({ id, name }) => (
                <NameCell render={<button type="button" onClick={() => setCurrent(id)} />}>
                  {name}
                </NameCell>
              ),
            },
            ...pick("status", "owner", "updated"),
          ]}
          rows={CONTENTS.slice(0, 4)}
          rowKey={rowKey}
          rowState={({ id }) => (id === current ? "current" : "default")}
        />
      </Card>
    </>
  );
}

function Expandable() {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set(["A-1024"]));
  return (
    <>
      {title("展开一行")}
      <Table
        variant="outline"
        label="能展开的表格"
        columns={pick("name", "status", "owner", "amount", "updated")}
        rows={CONTENTS.slice(0, 4)}
        rowKey={rowKey}
        expansion={{
          expanded,
          onChange: setExpanded,
          rowLabel,
          canExpand: ({ status }) => status !== "待处理",
          render: ({ id, department, owner }) => (
            <DescriptionList columns="auto">
              <DescriptionItem label="编号">{id}</DescriptionItem>
              <DescriptionItem label="创建人">{owner}</DescriptionItem>
              <DescriptionItem label="部门">{department}</DescriptionItem>
              <DescriptionItem label="说明">每季度第一周更新</DescriptionItem>
            </DescriptionList>
          ),
        }}
      />
    </>
  );
}

type Department = { id: string; name: string; head: string; people: number };
const TREE: Record<string, readonly Department[]> = {
  "": [{ id: "root", name: "总部", head: "张三", people: 128 }],
  root: [
    { id: "product", name: "产品部", head: "李四", people: 36 },
    { id: "market", name: "市场部", head: "王五", people: 24 },
    { id: "branch", name: "分公司（点开才读取）", head: "赵六", people: 68 },
  ],
  product: [
    { id: "design", name: "设计组", head: "孙七", people: 8 },
    { id: "engineering", name: "研发组", head: "周八", people: 28 },
  ],
  branch: [{ id: "south", name: "南方分公司", head: "吴九", people: 40 }],
};

function Tree() {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set(["root", "product"]));
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const loading = expanded.has("branch") && !loaded;
  return (
    <>
      {title("树形")}
      <Table
        variant="outline"
        label="部门"
        columns={[
          { key: "name", title: "名称", render: ({ name }) => <NameCell>{name}</NameCell> },
          { key: "head", title: "负责人", width: 160, render: ({ head }) => head },
          {
            key: "people",
            title: "人数",
            width: 128,
            align: "right",
            render: ({ people }) => <NumberCell>{String(people)}</NumberCell>,
          },
        ]}
        rows={TREE[""] ?? []}
        rowKey={({ id }) => id}
        selection={{ selected, onChange: setSelected, rowLabel: ({ name }) => name }}
        tree={{
          children: ({ id }) => (id === "branch" && !loaded ? [] : TREE[id]),
          expanded,
          onChange: (next) => {
            setExpanded(next);
            if (next.has("branch") && !loaded) setTimeout(() => setLoaded(true), 1500);
          },
          rowLabel: ({ name }) => name,
          loading: loading ? new Set(["branch"]) : undefined,
        }}
      />
    </>
  );
}

const STATUSES = Object.keys(STATUS_TONES).map((value) => ({
  value: value as ContentStatus,
  label: value,
}));

/** 整行一起改，改完点保存，存一秒 */
function RowEditing() {
  const [rows, setRows] = useState(() => CONTENTS.slice(0, 4));
  const [draft, setDraft] = useState<Content>();
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setSaving(false);
    setRows((all) => all.map((row) => (row.id === draft?.id ? draft : row)));
    setDraft(undefined);
  };
  const cancel = () => setDraft(undefined);
  const edits: Record<string, Pick<TableColumn<Content>, "edit">> = {
    name: {
      edit: () =>
        draft && (
          <TextField
            size="sm"
            aria-label="名称"
            readOnly={saving}
            value={draft.name}
            onValueChange={(name) => setDraft({ ...draft, name })}
            onClear={() => setDraft({ ...draft, name: "" })}
            className="w-full"
          />
        ),
    },
    status: {
      edit: () =>
        draft && (
          <SelectField
            size="sm"
            aria-label="状态"
            options={STATUSES}
            disabled={saving}
            value={draft.status}
            onValueChange={(status) => setDraft({ ...draft, status })}
            className="w-full"
          />
        ),
    },
    department: {
      edit: () =>
        draft && (
          <SelectField
            size="sm"
            aria-label="部门"
            options={DEPARTMENTS.map((value) => ({ value, label: value }))}
            disabled={saving}
            value={draft.department}
            onValueChange={(department) => setDraft({ ...draft, department })}
            className="w-full"
          />
        ),
    },
  };
  const columns: readonly TableColumn<Content>[] = [
    ...pick("name", "status"),
    text("department", "部门", 120),
    ...pick("updated"),
    {
      key: "actions",
      title: "操作",
      width: 148,
      render: (row) => (
        <ActionsCell>
          <Button
            variant="ghost"
            size="sm"
            disabled={draft !== undefined}
            onClick={() => setDraft(row)}
          >
            编辑
          </Button>
        </ActionsCell>
      ),
      edit: () => (
        <ActionsCell>
          <Button variant="ghost" size="sm" loading={saving} onClick={save}>
            保存
          </Button>
          <Button variant="ghost" size="sm" disabled={saving} onClick={cancel}>
            取消
          </Button>
        </ActionsCell>
      ),
    },
  ];
  return (
    <>
      {title("整行编辑")}
      <Table
        variant="outline"
        label="能整行编辑的表格"
        columns={columns.map((column) => ({ ...column, ...edits[column.key] }))}
        rows={rows}
        rowKey={rowKey}
        editing={draft && { key: draft.id, saving, onSave: save, onCancel: cancel }}
      />
    </>
  );
}

/** 点一格改一格。名称存一秒，金额小于 0 时存不成 */
function Editable() {
  const [rows, setRows] = useState(() => CONTENTS.slice(0, 4));
  const update = (id: string, part: Partial<Content>) =>
    setRows((all) => all.map((row) => (row.id === id ? { ...row, ...part } : row)));
  const columns = pick("name", "status", "amount", "updated").map((column): TableColumn<Content> =>
    column.key === "name"
      ? {
          ...column,
          render: ({ id, name }) => (
            <EditCell
              value={name}
              label={`${name}的名称`}
              onSave={async (next) => {
                await new Promise((done) => setTimeout(done, 1000));
                update(id, { name: next });
              }}
            />
          ),
        }
      : column.key === "amount"
        ? {
            ...column,
            render: ({ id, name, amount }) => (
              <EditCell
                align="right"
                inputMode="decimal"
                value={String(amount)}
                label={`${name}的金额`}
                onSave={(next) => {
                  const value = Number(next);
                  if (next.trim() !== "" && value >= 0) return update(id, { amount: value });
                  toast.error("金额要写成不小于 0 的数字");
                  return false;
                }}
              >
                <NumberCell>{formatAmount(amount)}</NumberCell>
              </EditCell>
            ),
          }
        : column,
  );
  return (
    <>
      {title("点一格改一格")}
      <Table
        variant="outline"
        label="能直接改的表格"
        columns={columns}
        rows={rows}
        rowKey={rowKey}
      />
    </>
  );
}

const MODULES = ["内容", "分类", "报表"];
const RIGHTS = ["查看", "新建", "导出"];

/** 勾选的表格：第一列写 rowHeader，读屏会先念这一行是谁；勾选居中 */
function Matrix() {
  const [checked, setChecked] = useState<ReadonlySet<string>>(
    new Set(["内容，查看", "报表，查看"]),
  );
  return (
    <>
      {title("一格一个勾选")}
      <Table
        label="能做什么"
        columns={[
          { key: "name", title: "模块", rowHeader: true, render: (name) => name },
          ...RIGHTS.map((right): TableColumn<string> => ({
            key: right,
            title: right,
            width: 104,
            align: "center",
            render: (name) => {
              const key = `${name}，${right}`;
              return (
                <Checkbox
                  aria-label={key}
                  checked={checked.has(key)}
                  onCheckedChange={(next) =>
                    setChecked((before) => {
                      const after = new Set(before);
                      if (next) after.add(key);
                      else after.delete(key);
                      return after;
                    })
                  }
                />
              );
            },
          })),
        ]}
        rows={MODULES}
        rowKey={(name) => name}
        variant="outline"
      />
    </>
  );
}
