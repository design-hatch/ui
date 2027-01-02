import { Table, type TableColumn } from "@ui/desktop/table";
import { PersonCell } from "../../components/person-cell";

type Task = { key: string; name: string; owner?: string; away?: boolean };

const TASKS: readonly Task[] = [
  { key: "plan", name: "项目计划", owner: "张三" },
  { key: "notes", name: "会议记录", owner: "李四", away: true },
  { key: "budget", name: "活动预算", owner: "欧阳长名字的同事" },
  { key: "draft", name: "没有负责人的草稿" },
];

const COLUMNS: readonly TableColumn<Task>[] = [
  { key: "name", title: "名称", render: ({ name }) => name },
  {
    key: "owner",
    title: "负责人",
    width: 128,
    render: ({ owner }) => owner && <PersonCell name={owner} />,
  },
];

/** 平时、不能选、名字太长、没有人 */
export function PersonCellDemo() {
  return (
    <div className="h-56 w-120 max-w-full">
      <Table
        label="任务"
        columns={COLUMNS}
        rows={TASKS}
        rowKey={({ key }) => key}
        rowLabel={({ name }) => name}
        rowDisabled={({ away = false }) => away && "没有权限"}
      />
    </div>
  );
}
