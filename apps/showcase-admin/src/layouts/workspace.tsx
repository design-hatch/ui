import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { ActionTarget, type Target } from "@/components/ui/action-target";
import { Button } from "@/components/ui/button";
import { CalendarEvent, type CalendarEventProps } from "@/components/ui/calendar-event";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cx, focusInner, type IconComponent, layer, layerHover } from "@/components/ui/lib";
import { ListGroup, ListItem } from "@/components/ui/list-item";
import type { RenderLink } from "@/components/ui/nav-link";
import { PageHeader } from "@/components/ui/page-header";
import { Table, type TableColumn } from "@/components/ui/table";
import { ActionsCell, DateCell, NameCell, PersonCell } from "@/components/ui/table-cells";
import { Tabs } from "@/components/ui/tabs";
import { Tag } from "@/components/ui/tag";
import { dayText, greeting } from "./day-text";
import { HandleTodoDialog, KINDS, type Todo, type TodoResult } from "./handle-todo-dialog";
import { PageBody } from "./page-body";
import { useScreen } from "./use-screen";

export type Shortcut = Target & { label: string; icon: IconComponent };

export type Meeting = Pick<CalendarEventProps, "title" | "time" | "location" | "tone" | "calendar">;

export type Visit = {
  id: string;
  title: string;
  /** 最后一次动它的人 */
  by: string;
  description: string;
  time: string;
  href: string;
};

/** 待审批的数量：菜单上的数字和标题下面那一句都用它 */
export const waiting = (todos: readonly Todo[]) =>
  todos.filter(({ kind, done }) => kind !== "填写" && !done).length;

type Tab = "approve" | "fill" | "done";

/** 工作台：每天打开先看到要处理的，直接在这里处理完 */
export function Workspace({
  now,
  user,
  todos,
  handling: firstHandling,
  onHandle,
  shortcuts,
  meetings,
  visits,
  onCreate,
  onViewAll,
  renderLink,
}: {
  /** 现在，写法是 2026-12-23 14:30。问候语和“今天”“明天”按它算 */
  now: string;
  user: string;
  todos: readonly Todo[];
  /** 打开时就在处理哪一件，值是 id */
  handling?: string;
  /** 处理一件，没成功时返回原因。成功后由外面把结果写进 todos */
  onHandle: (todo: Todo, result: Omit<TodoResult, "at">) => Promise<string | void>;
  shortcuts: readonly Shortcut[];
  /** 今天的，从早到晚 */
  meetings: readonly Meeting[];
  visits: readonly Visit[];
  onCreate: () => void;
  onViewAll: (what: string) => void;
  renderLink?: RenderLink;
}) {
  const [tab, setTab] = useState<Tab>("approve");
  const [handling, setHandling] = useState(() => todos.find(({ id }) => id === firstHandling));
  const box = useRef<HTMLDivElement>(null);
  /** 点的是第几行。处理完这一行没了，焦点放到补上来的那一行 */
  const row = useRef(0);

  const lists: Record<Tab, readonly Todo[]> = {
    approve: todos.filter(({ kind, done }) => kind !== "填写" && !done),
    fill: todos.filter(({ kind, done }) => kind === "填写" && !done),
    done: todos
      .filter(({ done }) => done)
      .toSorted((a, b) => (b.done?.at ?? "").localeCompare(a.done?.at ?? "")),
  };
  const list = lists[tab];
  const count = waiting(todos);

  const phone = useScreen() === "phone";
  const handle = (todo: Todo) => (
    <Button
      variant="ghost"
      size="sm"
      flush
      aria-label={`处理${todo.title}`}
      onClick={() => {
        row.current = list.indexOf(todo);
        setHandling(todo);
      }}
    >
      处理
    </Button>
  );
  const resultOf = ({ kind, done }: Todo) =>
    done && (done.passed ? KINDS[kind].passed : KINDS[kind].rejected);
  /** 手机上只有两列，类型、提交人和时间写在名称下面 */
  const phoneColumns: TableColumn<Todo>[] = [
    {
      key: "title",
      title: "事项",
      render: (todo) => (
        <NameCell
          description={
            todo.done
              ? `${todo.from} · ${dayText(todo.done.at, now)}`
              : `${todo.kind} · ${todo.from} · ${dayText(todo.due, now)} 截止`
          }
        >
          {todo.title}
        </NameCell>
      ),
    },
    tab === "done"
      ? { key: "result", title: "结果", width: 88, render: resultOf }
      : { key: "actions", title: "操作", width: 64, render: handle },
  ];
  const columns: TableColumn<Todo>[] = [
    { key: "title", title: "事项", render: ({ title }) => <NameCell>{title}</NameCell> },
    {
      key: "kind",
      title: "类型",
      width: 96,
      render: ({ kind }) => (
        <Tag size="sm" tone={KINDS[kind].tone}>
          {kind}
        </Tag>
      ),
    },
    { key: "from", title: "提交人", width: 128, render: ({ from }) => <PersonCell name={from} /> },
    ...(tab === "done"
      ? [
          { key: "result", title: "结果", width: 112, render: resultOf },
          {
            key: "at",
            title: "处理时间",
            width: 136,
            render: ({ done }: Todo) => done && <DateCell>{dayText(done.at, now)}</DateCell>,
          },
        ]
      : [
          {
            key: "due",
            title: "截止时间",
            width: 136,
            render: ({ due }: Todo) => <DateCell>{dayText(due, now)}</DateCell>,
          },
          {
            key: "actions",
            title: "操作",
            width: 112,
            render: (todo: Todo) => <ActionsCell>{handle(todo)}</ActionsCell>,
          },
        ]),
  ];

  const viewAll = (what: string) => (
    <Button
      variant="ghost"
      size="sm"
      aria-label={`查看全部${what}`}
      onClick={() => onViewAll(what)}
    >
      查看全部
    </Button>
  );
  return (
    <PageBody>
      <div className="flex flex-col gap-4">
        <PageHeader
          title={`${greeting(now)}，${user}`}
          description={
            count > 0
              ? `今天有 ${count} 件事要处理，${meetings.length} 个会议。`
              : lists.fill.length > 0
                ? `还有 ${lists.fill.length} 件要填写，今天有 ${meetings.length} 个会议。`
                : `要处理的都处理完了，今天有 ${meetings.length} 个会议。`
          }
          actions={
            <Button icon={Plus} onClick={onCreate}>
              新建
            </Button>
          }
        />
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,762fr)_minmax(20rem,374fr)]">
          <div className="flex min-w-0 flex-col gap-4">
            <Card title="待我处理" actions={viewAll("待办")}>
              <div ref={box}>
                <Tabs
                  label="待我处理"
                  items={[
                    { value: "approve", label: "待审批", count: lists.approve.length },
                    { value: "fill", label: "待填写", count: lists.fill.length },
                    { value: "done", label: "已处理" },
                  ]}
                  value={tab}
                  onValueChange={setTab}
                >
                  <div className="flex flex-col pt-4">
                    {list.length > 0 ? (
                      <Table
                        label="待我处理"
                        bare
                        rows={list}
                        rowKey={({ id }) => id}
                        columns={phone ? phoneColumns : columns}
                        density={phone ? "lg" : undefined}
                      />
                    ) : (
                      <EmptyState
                        size="sm"
                        title={tab === "done" ? "还没有处理过的" : "都处理完了"}
                        description={
                          tab === "done" ? "处理完的会移到这里。" : "有新的会出现在这里。"
                        }
                        className="self-center"
                      />
                    )}
                  </div>
                </Tabs>
              </div>
            </Card>
            <Card title="最近访问" actions={viewAll("最近访问")}>
              <ListGroup label="最近访问">
                {visits.map(({ id, title, by, description, time, href }) => (
                  <ListItem
                    key={id}
                    title={title}
                    description={description}
                    avatar={{ name: by }}
                    // 今天的只写几点
                    time={dayText(time, now).replace("今天 ", "")}
                    href={href}
                    renderLink={renderLink}
                  />
                ))}
              </ListGroup>
            </Card>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <Card title="快捷入口">
              <ul className="grid grid-cols-4">
                {shortcuts.map(({ label, icon: Icon, ...target }) => (
                  <li key={label}>
                    <ActionTarget
                      {...target}
                      renderLink={renderLink}
                      className={cx(
                        "flex w-full flex-col items-center gap-2 rounded-ui-md py-3 text-ui-sm text-ui-text-primary",
                        layer,
                        layerHover,
                        focusInner,
                      )}
                    >
                      <span className="flex size-10 items-center justify-center rounded-ui-lg bg-ui-brand-muted text-ui-brand-text">
                        <Icon size={20} />
                      </span>
                      {label}
                    </ActionTarget>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="今天的日程" actions={viewAll("日程")}>
              {meetings.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {meetings.map((meeting) => (
                    // 高 76 才放得下地点
                    <li key={`${meeting.time}${meeting.title}`} className="h-19">
                      <CalendarEvent type="block" {...meeting} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  size="sm"
                  title="今天没有会议"
                  description="有了会显示在这里。"
                  className="self-center"
                />
              )}
            </Card>
          </div>
        </div>
      </div>
      <HandleTodoDialog
        todo={handling}
        onClose={() => setHandling(undefined)}
        onHandle={onHandle}
        focusAfterHandle={() => {
          const buttons = [...(box.current?.querySelectorAll("tbody button") ?? [])];
          return (buttons[row.current] ??
            buttons.at(-1) ??
            box.current?.querySelector("[role=tabpanel]")) as HTMLElement | null;
        }}
      />
    </PageBody>
  );
}
