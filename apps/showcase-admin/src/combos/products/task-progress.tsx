import { useEffect, useState } from "react";
import { BulkActionBar } from "@ui/admin/bulk-action-bar";
import { Button } from "@ui/admin/button";
import { FloatingDock } from "@ui/admin/floating-dock";
import { toast } from "@ui/admin/toast";
import { type Task, TaskProgress } from "../../components/task-progress";
import { Row } from "../../row";

const TOTAL = 1284;
const rows = (done: number) =>
  `${done.toLocaleString("en-US")} / ${TOTAL.toLocaleString("en-US")} 行`;

const RUNNING: readonly Task[] = [
  {
    key: "export",
    name: "导出报表",
    state: "running",
    progress: 64,
    description: rows(820),
    onCancel: () => {},
  },
  {
    key: "import",
    name: "导入成员",
    state: "error",
    description: "第 36 行的日期格式不正确",
    action: { label: "重试", onClick: () => {} },
  },
  { key: "files", name: "导出附件", state: "waiting" },
];
const DONE = RUNNING.map(({ key, name }) => ({
  key,
  name,
  state: "success" as const,
  description: "1,284 行",
  action: { label: "下载", onClick: () => {} },
}));

const still = { open: true, onOpenChange: () => {} };

/** 停在右下角、会往前走的那一个 */
function Live() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(0);
  const [failed, setFailed] = useState(true);
  const [exporting, setExporting] = useState(true);
  const [count, setCount] = useState(0);
  const finished = done >= TOTAL;
  useEffect(() => {
    if (!open || finished) return;
    const timer = setInterval(() => setDone((now) => Math.min(TOTAL, now + 107)), 600);
    return () => clearInterval(timer);
  }, [open, finished]);
  const work = {
    description: finished ? "1,284 行" : rows(done),
    progress: (done / TOTAL) * 100,
    state: finished ? ("success" as const) : ("running" as const),
  };
  const download = { label: "下载", onClick: () => toast.success("已开始下载") };
  const tasks: Task[] = [
    ...(exporting
      ? [
          {
            key: "export",
            name: "导出报表",
            ...work,
            onCancel: finished ? undefined : () => setExporting(false),
            action: finished ? download : undefined,
          },
        ]
      : []),
    failed
      ? {
          key: "import",
          name: "导入成员",
          state: "error",
          description: "第 36 行的日期格式不正确",
          action: { label: "重试", onClick: () => setFailed(false) },
        }
      : { key: "import", name: "导入成员", ...work },
  ];
  return (
    <Row label="停在右下角">
      <Button
        variant="outline"
        onClick={() => {
          setDone(0);
          setFailed(true);
          setExporting(true);
          setOpen(true);
        }}
      >
        开始两个任务
      </Button>
      <Button variant="outline" onClick={() => setCount(count ? 0 : 3)}>
        {count ? "取消勾选" : "勾选 3 项，批量操作栏出来时往上让"}
      </Button>
      <FloatingDock>
        <TaskProgress
          tasks={tasks}
          open={open}
          onOpenChange={setOpen}
          onHistory={() => toast.text("这里打开任务记录")}
        />
      </FloatingDock>
      <BulkActionBar
        count={count}
        onClear={() => setCount(0)}
        className="fixed right-6 bottom-18 z-20"
      >
        <Button variant="outline" size="sm">
          导出
        </Button>
      </BulkActionBar>
    </Row>
  );
}

export function TaskProgressDemo() {
  return (
    <>
      <Row label="进行中">
        <TaskProgress tasks={RUNNING} {...still} />
      </Row>
      <Row label="已完成">
        <TaskProgress tasks={DONE} {...still} />
      </Row>
      <Row label="收起">
        <TaskProgress tasks={RUNNING} {...still} defaultCollapsed />
        <TaskProgress tasks={DONE} {...still} defaultCollapsed />
      </Row>
      <Live />
    </>
  );
}
