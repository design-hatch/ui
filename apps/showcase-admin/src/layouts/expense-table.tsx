import type { ReactNode } from "react";
import { Table, type TableColumn } from "@/components/ui/table";
import { DateCell, NameCell, NumberCell, PersonCell } from "@/components/ui/table-cells";
import { formatAmount } from "./content";

/** 一项费用。写了日期或负责人，就多出那一列；写了数量和单价，金额由它们算 */
export type Expense = {
  id: string;
  name: string;
  owner?: string;
  date?: string;
  quantity?: number;
  price?: number;
  amount?: number;
};

export const amountOf = ({ quantity = 0, price = 0, amount = quantity * price }: Expense) => amount;

const number = (children: string): ReactNode => <NumberCell>{children}</NumberCell>;

/** 费用明细，放在卡片和详情栏里 */
export function ExpenseTable({ expenses }: { expenses: readonly Expense[] }) {
  const has = (key: keyof Expense) => expenses.some((one) => one[key] !== undefined);
  // 有负责人的是正式的明细，名称加粗；审批里只是随单附的几笔
  const named = has("owner");
  const columns: TableColumn<Expense>[] = [
    {
      key: "name",
      title: "项目",
      minWidth: 120,
      render: ({ name }) => (named ? <NameCell>{name}</NameCell> : name),
    },
  ];
  if (named)
    columns.push({
      key: "owner",
      title: "负责人",
      width: 136,
      render: ({ owner }) => owner && <PersonCell name={owner} />,
    });
  if (has("date"))
    columns.push({
      key: "date",
      title: "日期",
      width: 136,
      render: ({ date }) => date && <DateCell>{date}</DateCell>,
    });
  if (has("quantity"))
    columns.push(
      {
        key: "quantity",
        title: "数量",
        width: 96,
        align: "right",
        render: ({ quantity = 0 }) => number(quantity.toLocaleString("en-US")),
      },
      {
        key: "price",
        title: "单价",
        width: 120,
        align: "right",
        render: ({ price = 0 }) => number(formatAmount(price)),
      },
    );
  columns.push({
    key: "amount",
    title: "金额",
    width: 128,
    align: "right",
    render: (one) => number(formatAmount(amountOf(one))),
  });
  return <Table label="费用明细" bare columns={columns} rows={expenses} rowKey={({ id }) => id} />;
}
