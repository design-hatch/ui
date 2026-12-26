import { Ellipsis } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { DropdownMenu, MenuDivider, MenuItem, MenuSub } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { KanbanCard } from "@/components/ui/kanban-card";
import { KanbanColumnHeader } from "@/components/ui/kanban-column-header";
import { cx } from "@/components/ui/lib";
import { dueText, isLate, type Stage, type Task } from "./task";
import { inStage, nudge, type Spot } from "./task-order.ts";
import { TaskTags } from "./task-tags";
import { focusCard, useKanbanDrag } from "./use-kanban-drag";

/** 看板：每一列自己上下滚动，列多时整块左右滚动。拖不了的人用卡片的更多 */
export function TaskBoard({
  stages,
  tasks,
  today,
  onOpen,
  onMove,
  onAdd,
  onRename,
  onDelete,
}: {
  stages: readonly Stage[];
  /** 筛选以后的，每一列照数组里的先后排 */
  tasks: readonly Task[];
  today: string;
  onOpen: (task: Task) => void;
  onMove: (id: string, spot: Spot) => void;
  onAdd: (stage: Stage) => void;
  onRename: (stage: Stage) => void;
  onDelete: (task: Task) => void;
}) {
  const board = useRef<HTMLDivElement>(null);
  const [said, setSaid] = useState("");
  /** 刚挪动的一张，等画好了再念它到了第几张 */
  const moved = useRef<{ id: string; focus: boolean }>(undefined);
  const { drag, grab } = useKanbanDrag({
    board,
    shown: tasks,
    onDrop: (id, spot) => {
      moved.current = { id, focus: false };
      onMove(id, spot);
    },
  });
  /** 用菜单挪的。换了一列以后卡片是新画的，焦点要跟过去；同一列的还在，菜单自己会放回去 */
  const send = (task: Task, spot: Spot) => {
    moved.current = { id: task.id, focus: spot.stage !== task.stage };
    onMove(task.id, spot);
  };
  useEffect(() => {
    if (!moved.current) return;
    const { id, focus } = moved.current;
    moved.current = undefined;
    const task = tasks.find((one) => one.id === id);
    const stage = stages.find((one) => one.id === task?.stage);
    if (!task || !stage) return;
    const own = inStage(tasks, stage.id);
    setSaid(
      `“${task.name}”在“${stage.title}”，第 ${own.indexOf(task) + 1} 张，共 ${own.length} 张`,
    );
    // 菜单和原来那一张一起没了，它会把焦点还给更早点过的按钮，等它还完
    if (focus) queueMicrotask(() => focusCard(board.current, id));
  }, [tasks, stages]);

  const look = (task: Task) => ({
    title: task.name,
    tags: <TaskTags task={task} />,
    due: dueText(task.due, today),
    overdue: isLate(task, stages, today),
    attachments: task.files,
    owner: { name: task.owner },
  });
  const menu = (task: Task) => {
    const up = nudge(tasks, task.id, -1);
    const down = nudge(tasks, task.id, 1);
    return (
      <DropdownMenu
        align="end"
        trigger={
          <IconButton
            icon={Ellipsis}
            label={`“${task.name}”的更多操作`}
            variant="outline"
            size="sm"
            tooltip={false}
          />
        }
      >
        <MenuItem onSelect={() => onOpen(task)}>编辑</MenuItem>
        <MenuSub label="移到">
          {stages
            .filter(({ id }) => id !== task.stage)
            .map(({ id, title }) => (
              <MenuItem key={id} onSelect={() => send(task, { stage: id })}>
                {title}
              </MenuItem>
            ))}
        </MenuSub>
        <MenuItem disabled={!up} onSelect={() => up && send(task, up)}>
          上移
        </MenuItem>
        <MenuItem disabled={!down} onSelect={() => down && send(task, down)}>
          下移
        </MenuItem>
        <MenuDivider />
        <MenuItem danger onSelect={() => onDelete(task)}>
          删除
        </MenuItem>
      </DropdownMenu>
    );
  };

  const held = tasks.find(({ id }) => id === drag?.id);
  return (
    <div
      ref={board}
      className={cx(
        "relative flex min-h-0 flex-1 gap-4 overflow-x-auto overflow-y-hidden px-6 pt-4 pb-6",
        drag && "cursor-grabbing",
      )}
    >
      {stages.map((stage) => {
        const own = inStage(tasks, stage.id);
        const spot = drag?.spot?.stage === stage.id ? drag.spot : undefined;
        /** 松手会放到的位置，和卡片一样高 */
        const gap = spot && (
          <li
            key="gap"
            aria-hidden
            style={{ height: drag?.height }}
            className="shrink-0 rounded-ui-md bg-ui-brand-subtle outline-1 -outline-offset-1 outline-ui-border-selected outline-dashed"
          />
        );
        const items: ReactNode[] = own.flatMap((task) => {
          const card = (
            <li key={task.id}>
              <KanbanCard
                {...look(task)}
                {...grab(task.id)}
                data-card={task.id}
                placeholder={drag?.id === task.id}
                onClick={() => onOpen(task)}
                actions={menu(task)}
                className="pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]"
              />
            </li>
          );
          if (spot?.before === task.id) return [gap, card];
          return spot?.after === task.id ? [card, gap] : [card];
        });
        if (spot && !spot.before && !spot.after) items.push(gap);
        return (
          <section
            key={stage.id}
            aria-labelledby={`stage-${stage.id}`}
            data-stage={stage.id}
            className={cx(
              "flex min-w-56 flex-1 flex-col gap-2 rounded-ui-md bg-ui-bg-page p-2 max-md:min-w-70",
              // 要换到这一列来
              spot && held?.stage !== stage.id && "inset-ring inset-ring-ui-border-selected",
            )}
          >
            <KanbanColumnHeader
              id={`stage-${stage.id}`}
              title={stage.title}
              tone={stage.tone}
              count={own.length}
              onAdd={() => onAdd(stage)}
              menu={<MenuItem onSelect={() => onRename(stage)}>重命名</MenuItem>}
            />
            <ul
              data-list
              className={cx(
                "relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto",
                // 拖着的时候，经过的卡片不要有悬停的反应
                drag && "pointer-events-none",
              )}
            >
              {items}
              {items.length === 0 && (
                <li className="py-6 text-center text-ui-sm text-ui-text-tertiary">还没有任务</li>
              )}
            </ul>
          </section>
        );
      })}
      <span role="status" className="sr-only">
        {said}
      </span>
      {drag && held && (
        <KanbanCard
          {...look(held)}
          dragging
          aria-hidden
          style={{ position: "fixed", left: drag.x, top: drag.y, width: drag.width }}
          className="pointer-events-none"
        />
      )}
    </div>
  );
}
