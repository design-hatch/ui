import { History } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { Dialog, DialogClose } from "@ui/admin/dialog";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { PageHeader } from "@ui/admin/page-header";
import { PageState } from "@ui/admin/page-state";
import { Pagination } from "@ui/admin/pagination";
import { ProgressBar } from "@ui/admin/progress-bar";
import { StatusDot, type StatusDotTone } from "@ui/admin/status-dot";
import { Table, TableFooter, type TableColumn } from "@ui/admin/table";
import { ActionsCell, DateCell, NameCell } from "@ui/admin/table-cells";
import { Tabs } from "@ui/admin/tabs";
import { Tag } from "@ui/admin/tag";
import { PersonCell } from "../components/person-cell";
import type { TaskActions } from "./task-panel";
import { isActive, percentOf, type TaskRecord, type TaskState } from "./task-store.ts";
import { usePaged } from "./use-paged";

type Show = "all" | "active" | "failed";

const STATES: Record<TaskState, { label: string; tone: StatusDotTone }> = {
  waiting: { label: "排队中", tone: "neutral" },
  running: { label: "进行中", tone: "info" },
  success: { label: "已完成", tone: "success" },
  error: { label: "失败", tone: "error" },
  canceled: { label: "已取消", tone: "neutral" },
  expired: { label: "已过期", tone: "neutral" },
};

const isIn = (show: Show) => (task: TaskRecord) =>
  show === "all" || (show === "active" ? isActive(task) : task.state === "error");

/** 以前的和正在进行的导入、导出。和右下角的任务进度是同一份数据 */
export function TaskRecords({ tasks, ...actions }: TaskActions & { tasks: readonly TaskRecord[] }) {
  const [show, setShow] = useState<Show>("all");
  const [asked, setAsked] = useState<TaskRecord>();
  const [reading, setReading] = useState(false);
  const found = tasks.filter(isIn(show));
  const { shown, page, pageSize, setPage, setPageSize, scrollKey } = usePaged(found, show);
  const body = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLTableElement>(null);
  // 操作跟着状态换，点完就不是原来那个按钮了
  const keepFocus = useFocusKeep(body, () => table.current);
  const count = (one: Show) => tasks.filter(isIn(one)).length;

  const columns: readonly TableColumn<TaskRecord>[] = [
    { key: "name", title: "任务", render: ({ name }) => <NameCell>{name}</NameCell> },
    { key: "kind", title: "类型", width: 96, render: ({ kind }) => <Tag size="sm">{kind}</Tag> },
    {
      key: "progress",
      title: "进度",
      width: 176,
      render: (task) => (
        <span className="flex w-full items-center gap-2">
          <ProgressBar
            hideLabel
            label={`${task.name}的进度`}
            value={percentOf(task)}
            className="min-w-0 flex-1"
          />
          <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-secondary tabular-nums">
            {percentOf(task)}%
          </span>
        </span>
      ),
    },
    {
      key: "state",
      title: "状态",
      width: 120,
      render: ({ state }) => <StatusDot tone={STATES[state].tone}>{STATES[state].label}</StatusDot>,
    },
    { key: "by", title: "发起人", width: 128, render: ({ by }) => <PersonCell name={by} /> },
    {
      key: "started",
      title: "开始时间",
      width: 168,
      render: ({ started }) => <DateCell>{started}</DateCell>,
    },
    {
      key: "actions",
      title: "操作",
      width: 156,
      render: (task) => (
        <ActionsCell>
          {operationsOf(task).map(({ label, run }) => (
            <Button
              key={label}
              variant="ghost"
              size="sm"
              aria-label={`${label}，${task.name}`}
              onClick={run}
            >
              {label}
            </Button>
          ))}
        </ActionsCell>
      ),
    },
  ];

  /** 能做什么跟着状态走 */
  function operationsOf(task: TaskRecord) {
    const restart = (label: string) => ({ label, run: () => actions.onRestart(task) });
    if (isActive(task)) return [{ label: "取消", run: () => actions.onCancel(task) }];
    if (task.state === "success")
      return [
        task.kind === "导出"
          ? { label: "下载", run: () => actions.onDownload(task) }
          : { label: "看结果", run: () => actions.onResult(task) },
      ];
    if (task.state === "error")
      return [
        restart("重试"),
        {
          label: "看原因",
          run: () => {
            setAsked(task);
            setReading(true);
          },
        },
      ];
    return [restart(task.kind === "导出" ? "重新导出" : "重新导入")];
  }

  return (
    <>
      <PageHeader variant="bar" title="任务记录" />
      <Tabs
        variant="bar"
        label="任务状态"
        items={[
          { value: "all", label: "全部", badge: tasks.length },
          { value: "active", label: "进行中", badge: count("active") },
          { value: "failed", label: "失败", badge: count("failed") },
        ]}
        value={show}
        onValueChange={setShow}
      />
      <div ref={body} {...keepFocus} className="flex min-h-0 flex-1 flex-col">
        <Table
          ref={table}
          label="任务记录"
          columns={columns}
          rows={shown}
          rowKey={({ id }) => id}
          scrollKey={scrollKey}
          empty={
            found.length === 0 ? (
              <PageState
                icon={History}
                title={show === "failed" ? "没有失败的任务" : "没有正在进行的任务"}
                message="导入和导出的进度会列在这里。"
              />
            ) : undefined
          }
          className="flex-1"
        />
      </div>
      {found.length > 0 && (
        <TableFooter>
          <Pagination
            page={page}
            onPageChange={setPage}
            total={found.length}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
        </TableFooter>
      )}
      <Dialog
        open={reading}
        onOpenChange={setReading}
        title={`“${asked?.name}”没有完成`}
        // 重试以后这一行的按钮换了，焦点留在表格上
        focusAfterClose={() =>
          tasks.find(({ id }) => id === asked?.id)?.state === "error" ? undefined : table.current
        }
        actions={
          <>
            <DialogClose>关闭</DialogClose>
            <Button
              onClick={() => {
                if (asked) actions.onRestart(asked);
                setReading(false);
              }}
            >
              重试
            </Button>
          </>
        }
      >
        {asked && (
          <DescriptionList columns={1}>
            <DescriptionItem label="原因">{asked.reason}</DescriptionItem>
            <DescriptionItem label="做到哪了">
              {`${asked.done.toLocaleString("en-US")} / ${asked.total.toLocaleString("en-US")} 行`}
            </DescriptionItem>
            <DescriptionItem label="发起人">{asked.by}</DescriptionItem>
            <DescriptionItem label="开始时间">{asked.started}</DescriptionItem>
          </DescriptionList>
        )}
      </Dialog>
    </>
  );
}
