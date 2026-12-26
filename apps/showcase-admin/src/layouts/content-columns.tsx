import { Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { StatusDot } from "@/components/ui/status-dot";
import type { TableColumn } from "@/components/ui/table";
import {
  ActionsCell,
  DateCell,
  NameCell,
  NumberCell,
  PersonCell,
} from "@/components/ui/table-cells";
import { toast } from "@/components/ui/toast";
import { type Content, formatAmount, STATUS_TONES } from "../samples/content";

/** 内容列表的几列。最后一列直接露出最常用的两个操作，其余收进更多 */
export const contentColumns = ({
  onEdit,
  onToggle,
  onDelete,
}: {
  onEdit: (item: Content) => void;
  /** 启用和停用互换 */
  onToggle: (item: Content) => void;
  onDelete: (item: Content) => void;
}): TableColumn<Content>[] => [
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
        <Button variant="ghost" size="sm" flush onClick={() => onEdit(item)}>
          编辑
        </Button>
        <Button variant="ghost" size="sm" flush onClick={() => onToggle(item)}>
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
          <MenuItem danger onSelect={() => onDelete(item)}>
            删除
          </MenuItem>
        </DropdownMenu>
      </ActionsCell>
    ),
  },
];
