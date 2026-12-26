import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SelectField } from "@/components/ui/select-field";
import { StatusDot } from "@/components/ui/status-dot";
import { Table, type TableColumn, type TableSort } from "@/components/ui/table";
import { DateCell, NameCell, NumberCell, PersonCell } from "@/components/ui/table-cells";
import { type Content, CONTENTS, formatAmount, STATUS_TONES } from "../samples/content";
import { Row } from "../row";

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
  empty: <EmptyState action={<Button>新建</Button>} />,
  noresult: <EmptyState type="noresult" action={<Button variant="outline">清空筛选</Button>} />,
  error: <EmptyState type="error" action={<Button variant="outline">重试</Button>} />,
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
  return (
    <>
      <Row label="换个样子">
        <SelectField
          prefix="内容"
          options={STATES}
          value={state}
          onValueChange={setState}
          className="w-40"
        />
        <SelectField
          prefix="行高"
          options={DENSITIES}
          value={density}
          onValueChange={setDensity}
          className="w-36"
        />
      </Row>
      <Table
        framed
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
        loading={state === "loading"}
        empty={state === "ready" || state === "loading" ? undefined : EMPTY[state]}
        footer={<Pagination page={page} onPageChange={setPage} total={1284} pageSize={6} />}
      />
    </>
  );
}
