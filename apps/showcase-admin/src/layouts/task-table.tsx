import { Ellipsis } from "lucide-react";
import { type RefObject, useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { StatusDot } from "@/components/ui/status-dot";
import { Table, type TableColumn, type TableSort } from "@/components/ui/table";
import {
  ActionsCell,
  DateCell,
  NameCell,
  NumberCell,
  PersonCell,
} from "@/components/ui/table-cells";
import { sorted } from "./content-filter";
import { isLate, type Stage, type Task } from "./task";
import { inStage } from "./task-order.ts";
import { TaskTags } from "./task-tags";

/** 同一批任务排成表格。没有按表头排序时，和看板的先后一样 */
export function TaskTable({
  stages,
  tasks,
  today,
  onOpen,
  onMove,
  onDelete,
  ref,
}: {
  stages: readonly Stage[];
  tasks: readonly Task[];
  today: string;
  onOpen: (task: Task) => void;
  /** 移到另一列的最后 */
  onMove: (id: string, spot: { stage: string }) => void;
  onDelete: (task: Task) => void;
  ref?: RefObject<HTMLTableElement | null>;
}) {
  const [sort, setSort] = useState<TableSort>();
  const rows = sorted(
    stages.flatMap(({ id }) => inStage(tasks, id)),
    sort,
  );
  const columns: TableColumn<Task>[] = [
    {
      key: "name",
      title: "名称",
      minWidth: 224,
      sortable: true,
      render: (task) => (
        <span data-card={task.id} className="block min-w-0">
          <NameCell
            render={<button type="button" onClick={() => onOpen(task)} className="text-left" />}
          >
            {task.name}
          </NameCell>
        </span>
      ),
    },
    {
      key: "id",
      title: "编号",
      width: 96,
      sortable: true,
      render: ({ id }) => <NumberCell>{id}</NumberCell>,
    },
    {
      key: "kind",
      title: "类别",
      width: 120,
      render: (task) => (
        <span className="flex gap-1">
          <TaskTags task={task} />
        </span>
      ),
    },
    {
      key: "stage",
      title: "阶段",
      width: 104,
      render: ({ stage }) => {
        const own = stages.find(({ id }) => id === stage);
        return own && <StatusDot tone={own.tone}>{own.title}</StatusDot>;
      },
    },
    {
      key: "owner",
      title: "负责人",
      width: 128,
      render: ({ owner }) => <PersonCell name={owner} />,
    },
    {
      key: "due",
      title: "截止日期",
      width: 128,
      sortable: true,
      render: (task) =>
        isLate(task, stages, today) ? (
          <span className="font-ui-number text-ui-error-text tabular-nums">
            {task.due}
            <span className="sr-only">，已逾期</span>
          </span>
        ) : (
          <DateCell>{task.due}</DateCell>
        ),
    },
    {
      key: "files",
      title: "附件",
      width: 80,
      align: "right",
      render: ({ files }) => <NumberCell>{String(files)}</NumberCell>,
    },
    {
      key: "actions",
      title: "操作",
      width: 112,
      render: (task) => (
        <ActionsCell>
          <Button
            variant="ghost"
            size="sm"
            flush
            aria-label={`编辑${task.name}`}
            onClick={() => onOpen(task)}
          >
            编辑
          </Button>
          <DropdownMenu
            align="end"
            trigger={
              <IconButton
                icon={Ellipsis}
                label={`“${task.name}”的更多操作`}
                size="sm"
                tooltip={false}
              />
            }
          >
            {stages
              .filter(({ id }) => id !== task.stage)
              .map(({ id, title }) => (
                <MenuItem key={id} onSelect={() => onMove(task.id, { stage: id })}>
                  移到{title}
                </MenuItem>
              ))}
            <MenuDivider />
            <MenuItem danger onSelect={() => onDelete(task)}>
              删除
            </MenuItem>
          </DropdownMenu>
        </ActionsCell>
      ),
    },
  ];
  return (
    <Table
      ref={ref}
      label="任务列表"
      columns={columns}
      rows={rows}
      rowKey={({ id }) => id}
      sort={sort}
      onSortChange={setSort}
      className="flex-1"
    />
  );
}
