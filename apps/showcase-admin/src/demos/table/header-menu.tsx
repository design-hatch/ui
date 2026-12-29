import { useState } from "react";
import { HeaderMenu } from "@/components/ui/header-menu";
import { Table, type TableColumn, type TableSort } from "@/components/ui/table";
import { DateCell, NameCell, NumberCell } from "@/components/ui/table-cells";
import { Button } from "@/components/ui/button";
import { Row } from "../../row";
import { type Content, CONTENTS, formatAmount } from "../../samples/content";

export function HeaderMenuDemo() {
  const [sort, setSort] = useState<TableSort>();
  const [filtered, setFiltered] = useState<ReadonlySet<string>>(new Set(["department"]));
  const [pinned, setPinned] = useState<ReadonlySet<string>>(new Set());
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());

  const flip = (set: ReadonlySet<string>, key: string) =>
    set.has(key) ? new Set([...set].filter((item) => item !== key)) : new Set([...set, key]);
  const column = (
    key: string,
    title: string,
    rest: Pick<TableColumn<Content>, "width" | "align" | "render">,
  ): TableColumn<Content> => ({
    ...rest,
    key,
    title,
    sortable: true,
    filtered: filtered.has(key),
    pin: pinned.has(key) ? "left" : undefined,
    menu: (
      <HeaderMenu
        title={title}
        sort={sort?.key === key ? sort.direction : undefined}
        onSortChange={(direction) => setSort({ key, direction })}
        onFilter={() => setFiltered(flip(filtered, key))}
        pinned={pinned.has(key)}
        onPinnedChange={() => setPinned(flip(pinned, key))}
        onHide={() => setHidden(flip(hidden, key))}
      />
    ),
  });
  const columns: readonly TableColumn<Content>[] = [
    {
      key: "name",
      title: "名称",
      pin: pinned.size > 0 ? "left" : undefined,
      width: pinned.size > 0 ? 232 : undefined,
      render: ({ name }) => <NameCell>{name}</NameCell>,
    },
    column("department", "部门", { width: 160, render: ({ department }) => department }),
    column("owner", "负责人", { width: 160, render: ({ owner }) => owner }),
    column("amount", "金额", {
      width: 160,
      align: "right",
      render: ({ amount }) => <NumberCell>{formatAmount(amount)}</NumberCell>,
    }),
    column("updated", "更新时间", {
      width: 200,
      render: ({ updated }) => <DateCell>{updated}</DateCell>,
    }),
  ];
  const rows = CONTENTS.slice(0, 4).toSorted((a, b) => {
    const key = sort?.key as "amount" | undefined;
    if (!sort || !key) return 0;
    const order = String(a[key]).localeCompare(String(b[key]), "zh-CN", { numeric: true });
    return sort.direction === "asc" ? order : -order;
  });
  return (
    <>
      <Table
        framed
        label="带表头菜单的表格"
        columns={columns.filter(({ key }) => !hidden.has(key))}
        rows={rows}
        rowKey={({ id }) => id}
        sort={sort}
        onSortChange={setSort}
      />
      <Row label="隐藏的列">
        <Button variant="outline" disabled={hidden.size === 0} onClick={() => setHidden(new Set())}>
          全部显示
        </Button>
      </Row>
    </>
  );
}
