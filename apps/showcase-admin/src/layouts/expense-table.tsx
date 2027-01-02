import type { ReactNode } from "react";
import { Table, type TableColumn } from "@ui/admin/table";
import { DateCell, NameCell, NumberCell } from "@ui/admin/table-cells";
import { PersonCell } from "../components/person-cell";
import { formatAmount } from "./content";
import { useScreen } from "./use-screen";

/** 一项费用。写了日期、负责人或凭证，就多出那一列；写了数量和单价，金额由它们算 */
export type Expense = {
  id: string;
  name: string;
  owner?: string;
  date?: string;
  /** 发票、收据有几张 */
  receipts?: number;
  quantity?: number;
  price?: number;
  amount?: number;
};

export const amountOf = ({ quantity = 0, price = 0, amount = quantity * price }: Expense) => amount;

const number = (children: string): ReactNode => <NumberCell>{children}</NumberCell>;

/** 费用明细，放在卡片和详情栏里。手机上一笔一条：左边是名称和怎么算的，右边是金额 */
export function ExpenseTable({
  expenses,
  brief = false,
}: {
  expenses: readonly Expense[];
  /** 旁边还有列表的窄地方用：不写凭证，名称也不加粗 */
  brief?: boolean;
}) {
  if (useScreen() === "phone") return <ExpenseItems expenses={expenses} />;
  const has = (key: keyof Expense) => expenses.some((one) => one[key] !== undefined);
  const columns: TableColumn<Expense>[] = [
    {
      key: "name",
      title: "项目",
      minWidth: 120,
      render: ({ name }) => (brief ? name : <NameCell>{name}</NameCell>),
    },
  ];
  if (has("owner"))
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
  if (!brief && has("receipts"))
    columns.push({
      key: "receipts",
      title: "凭证",
      width: 96,
      render: ({ receipts }) => receipts !== undefined && `${receipts} 张`,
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
  return (
    <Table
      label="费用明细"
      variant="plain"
      columns={columns}
      rows={expenses}
      rowKey={({ id }) => id}
    />
  );
}

const ExpenseItems = ({ expenses }: { expenses: readonly Expense[] }) => (
  <ul aria-label="费用明细" className="flex flex-col">
    {expenses.map((one) => (
      <li
        key={one.id}
        className="flex items-center gap-3 border-b border-ui-bg-sunken py-3 first:pt-0 last:border-0 last:pb-0"
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-ui-md font-ui-medium text-ui-text-primary">
            {one.name}
          </span>
          <span className="truncate text-ui-sm text-ui-text-secondary">{noteOf(one)}</span>
        </div>
        <span className="shrink-0 font-ui-number text-ui-md font-ui-medium text-ui-text-primary">
          {formatAmount(amountOf(one))}
        </span>
      </li>
    ))}
  </ul>
);

const noteOf = ({ quantity, price = 0, owner, date, receipts }: Expense) =>
  [
    quantity !== undefined && `${quantity.toLocaleString("en-US")} × ${formatAmount(price)}`,
    owner,
    date,
    receipts !== undefined && `${receipts} 张凭证`,
  ]
    .filter(Boolean)
    .join(" · ");

/** 明细下面的合计，由上面几行加出来。手机上不显示，总数已经写在上面的字段里 */
export const ExpenseTotal = ({ expenses }: { expenses: readonly Expense[] }) => (
  <p className="flex max-md:hidden items-center justify-end gap-3 px-3 text-ui-sm text-ui-text-secondary">
    合计
    <span className="font-ui-number text-ui-lg font-ui-semibold text-ui-text-primary tabular-nums">
      {formatAmount(expenses.reduce((sum, one) => sum + amountOf(one), 0))}
    </span>
  </p>
);
