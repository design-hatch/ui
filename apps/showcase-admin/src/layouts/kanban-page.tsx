import { Calendar, Columns3, List, Plus, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { NO_FILTER } from "./content-filter";
import { ContentToolbar } from "./content-toolbar";
import { RenameStageDialog } from "./rename-stage-dialog";
import type { Stage, Task, TaskBrief } from "./task";
import { TaskBoard } from "./task-board";
import { TaskCalendar } from "./task-calendar";
import { TaskDialog, type TaskTarget } from "./task-dialog";
import { isShown, taskFields } from "./task-fields";
import { TaskTable } from "./task-table";
import { inStage, type Spot } from "./task-order.ts";
import { type TaskRequests, useTasks } from "./use-tasks";

const MODES = [
  { value: "list", label: "列表", icon: List },
  { value: "board", label: "看板", icon: Columns3 },
  { value: "calendar", label: "日历", icon: Calendar },
] as const;
type Mode = (typeof MODES)[number]["value"];

const notYet = () => toast.text("这里还没做");

/** 看板：一批任务按阶段分列，也能换成列表和日历看。三种看法是同一份数据、同一份筛选 */
export function KanbanPage({
  title,
  stages: firstStages,
  tasks: firstTasks,
  owners,
  today,
  me,
  onRefresh,
  ...requests
}: TaskRequests & {
  title: string;
  stages: readonly Stage[];
  tasks: readonly Task[];
  /** 能选的负责人 */
  owners: readonly string[];
  /** 今天，写成 2026-12-23。过没过截止日期按它算 */
  today: string;
  /** 登录的人，条件里写成“我” */
  me: string;
  onRefresh: Request;
}) {
  const board = useTasks({ stages: firstStages, tasks: firstTasks }, requests);
  const { tasks, stages } = board;
  const [mode, setMode] = useState<Mode>("board");
  const [filter, setFilter] = useState(NO_FILTER);
  const [target, setTarget] = useState<TaskTarget>();
  const [renaming, setRenaming] = useState<Stage>();
  const [deleting, setDeleting] = useState<Task>();
  const [confirming, setConfirming] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const search = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  /** 删掉一条以后焦点去哪里 */
  const next = useRef<HTMLElement>(null);
  const find = (id: string | undefined) =>
    body.current?.querySelector<HTMLElement>(
      `[data-card="${id}"] h3 button, span[data-card="${id}"] button, div[data-card="${id}"] button`,
    );

  const fields = useMemo(() => taskFields(tasks, stages, today, me), [tasks, stages, today, me]);
  const shown = tasks.filter((task) => isShown(task, filter));

  /** 筛选着阶段时移走的一张，画好以后就不在眼前了，焦点放到旁边那一张上 */
  const gone = useRef<{ near: string | undefined }>(undefined);
  useEffect(() => {
    if (!gone.current) return;
    const { near } = gone.current;
    gone.current = undefined;
    // 菜单和这一张一起没了，它会把焦点还给更早点过的按钮，等它还完
    queueMicrotask(() => (find(near) ?? search.current)?.focus());
  });
  const move = (id: string, spot: Spot) => {
    const task = tasks.find((one) => one.id === id);
    if (task && !isShown({ ...task, stage: spot.stage }, filter)) {
      const own = inStage(shown, task.stage);
      const index = own.indexOf(task);
      gone.current = { near: (own[index + 1] ?? own[index - 1])?.id };
      const to = stages.find((stage) => stage.id === spot.stage)?.title;
      toast.success(`“${task.name}”移到了“${to}”，它不符合现在的筛选`);
    }
    board.move(id, spot);
  };

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    const reason = await attempt(onRefresh);
    setRefreshing(false);
    if (reason) toast.error(`没有刷新：${reason}`);
    else toast.success("已经是最新的");
  };
  const save = async ({ task }: TaskTarget, brief: TaskBrief) => {
    const reason = await (task ? board.save(task.id, brief) : board.add(brief));
    if (reason) return reason;
    const seen = isShown({ ...brief, id: task?.id ?? "", files: 0 }, filter);
    toast.success(
      `已${task ? "保存" : "新建"}“${brief.name}”${seen ? "" : "，它不符合现在的筛选"}`,
    );
  };
  const remove = async () => {
    if (!deleting) return;
    const { id, name, stage } = deleting;
    const own = inStage(shown, stage);
    const index = own.findIndex((task) => task.id === id);
    const near = own[index + 1] ?? own[index - 1];
    const reason = await attempt(() => board.remove(id));
    if (reason) toast.error(`没有删除：${reason}`);
    else {
      next.current = find(near?.id) ?? search.current;
      toast.success(`已删除“${name}”`);
    }
    return !reason;
  };

  const actions = {
    stages,
    tasks: shown,
    today,
    onOpen: (task: Task) => setTarget({ task, stage: task.stage }),
    onMove: move,
    onDelete: (task: Task) => {
      setDeleting(task);
      setConfirming(true);
    },
  };
  const add = (stage: string, due?: string) => setTarget({ stage, due });
  const first = stages[0]?.id ?? "";
  return (
    <>
      <PageHeader
        type="list"
        title={title}
        actions={
          <>
            <Button variant="outline" onClick={notYet}>
              导出
            </Button>
            <Button icon={Plus} onClick={() => add(first)}>
              新建
            </Button>
          </>
        }
      />
      <ContentToolbar
        ref={search}
        compact
        filter={filter}
        onChange={setFilter}
        fields={fields}
        onSaveView={notYet}
        actions={
          <>
            <SegmentedControl
              iconOnly
              aria-label="显示方式"
              options={MODES}
              value={mode}
              onValueChange={setMode}
            />
            <IconButton icon={RefreshCw} label="刷新" onClick={refresh} />
          </>
        }
      />
      <div ref={body} aria-busy={refreshing} className="flex min-h-0 flex-1 flex-col">
        {shown.length === 0 && tasks.length > 0 ? (
          <EmptyState
            type="noresult"
            description="换个条件，或清空筛选后再看。"
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setFilter(NO_FILTER);
                  search.current?.focus();
                }}
              >
                清空筛选
              </Button>
            }
            className="m-auto"
          />
        ) : mode === "board" ? (
          <TaskBoard {...actions} onAdd={({ id }) => add(id)} onRename={setRenaming} />
        ) : mode === "list" ? (
          <TaskTable {...actions} />
        ) : (
          <TaskCalendar {...actions} onAdd={(due) => add(first, due)} />
        )}
      </div>
      <TaskDialog
        target={target}
        stages={stages}
        owners={owners}
        onClose={() => setTarget(undefined)}
        onSave={save}
        // 改完可能换了一列、被筛掉了，按编号找回来；新建的回到点的那个按钮
        focusAfterClose={({ task }) => task && (find(task.id) ?? search.current)}
      />
      <RenameStageDialog
        stage={renaming}
        stages={stages}
        onClose={() => setRenaming(undefined)}
        onRename={({ id }, title) => board.rename(id, title)}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        type="danger"
        title={`删除“${deleting?.name}”？`}
        description="删除后不能恢复，附件也会一起删掉。"
        confirmLabel="删除"
        onConfirm={remove}
        focusAfterConfirm={next}
      />
    </>
  );
}
