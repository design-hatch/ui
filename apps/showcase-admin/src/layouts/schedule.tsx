import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { monthOf } from "@/components/ui/date";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";
import { DayDialog, useDayDialog } from "./day-dialog";
import { MonthView } from "./month-view";
import { PeriodNav } from "./period-nav";
import { type OpenedEvent, ScheduleCard } from "./schedule-card";
import { ScheduleDialog, type ScheduleTarget } from "./schedule-dialog";
import { type OpenEvent, ScheduleEvent } from "./schedule-event";
import type { ScheduleBrief, ScheduleCalendar, ScheduleItem } from "./schedule-item";
import {
  dayName,
  inOrder,
  isOn,
  nextSlot,
  type ScheduleView,
  type Span,
  timeOn,
  timeText,
  turn,
  viewTitle,
  weekOf,
  weeksOf,
} from "./schedule-time.ts";
import { TimeGrid } from "./time-grid";
import { useDismissPress } from "./use-dismiss-press";
import { type ScheduleRequests, useSchedule } from "./use-schedule";

const VIEWS = [
  { value: "month", label: "月" },
  { value: "week", label: "周" },
  { value: "day", label: "日" },
] as const satisfies readonly { value: ScheduleView; label: string }[];

const SCOPES = [
  { value: "all", label: "我的和团队" },
  { value: "me", label: "只看我的" },
  { value: "team", label: "只看团队" },
] as const;
type Scope = (typeof SCOPES)[number]["value"];

/** 日程：月、周、日三种看法，换来换去停在同一天。拖着能改时间，不用拖的在详情里改 */
export function Schedule({
  view: firstView = "month",
  day: firstDay,
  events,
  calendars,
  now,
  ...requests
}: ScheduleRequests & {
  /** 打开时是哪种看法 */
  view?: ScheduleView;
  /** 打开时停在哪一天，写成 2026-12-23。不传就是今天 */
  day?: string;
  events: readonly ScheduleItem[];
  calendars: readonly ScheduleCalendar[];
  /** 现在，写成 2026-12-23 14:30 */
  now: string;
}) {
  const today = now.slice(0, 10);
  const { items, move, add, save, remove } = useSchedule(events, requests);
  const [view, setView] = useState<ScheduleView>(firstView);
  /** 停在哪一天，画的是它所在的那个月、那一周 */
  const [day, setDay] = useState(firstDay ?? today);
  const [scope, setScope] = useState<Scope>("all");
  const [opened, setOpened] = useState<OpenedEvent>();
  const [target, setTarget] = useState<ScheduleTarget>();
  const reading = useDayDialog();
  const [deleting, setDeleting] = useState<ScheduleItem>();
  const [confirming, setConfirming] = useState(false);
  const [said, setSaid] = useState("");
  const isDismiss = useDismissPress(opened !== undefined);

  const root = useRef<HTMLDivElement>(null);
  const create = useRef<HTMLButtonElement>(null);
  /** 删掉以后焦点去哪里 */
  const next = useRef<HTMLElement>(null);
  /** 从哪里点的新建：日期，还是“新建日程”。在空着的地方拖出来的没有 */
  const opener = useRef<HTMLElement>(null);
  const find = (id: string | undefined) =>
    root.current?.querySelector<HTMLElement>(`[data-event="${id}"] button`);

  const isSeen = ({ calendar }: Pick<ScheduleItem, "calendar">) =>
    scope === "all" || calendars.find(({ id }) => id === calendar)?.owner === scope;
  const shown = items.filter(isSeen);
  const days =
    view === "month" ? weeksOf(monthOf(day)).flat() : view === "week" ? weekOf(day) : [day];

  const open: OpenEvent = (item, anchor) => setOpened({ item, anchor });
  const draft = (span: Span) => {
    const from = document.activeElement;
    opener.current = from instanceof HTMLElement && from !== document.body ? from : null;
    setTarget({ span });
  };
  const change = (item: ScheduleItem, span: Span) => {
    move(item, span);
    setSaid(`“${item.title}”改到 ${dayName(span.start.slice(0, 10))} ${timeText(span)}`);
  };
  const submit = async ({ item }: ScheduleTarget, brief: ScheduleBrief) => {
    const reason = await (item ? save(item.id, brief) : add(brief));
    if (reason) return reason;
    // 不在眼前的，翻到它那一天
    if (!days.some((one) => isOn(brief, one))) setDay(brief.start.slice(0, 10));
    toast.success(
      `已${item ? "保存" : "新建"}“${brief.title}”${isSeen(brief) ? "" : "，它不在现在选的日历里"}`,
    );
  };
  const confirmRemove = async () => {
    if (!deleting) return;
    const { id, title } = deleting;
    const around = [...(root.current?.querySelectorAll<HTMLElement>("[data-event]") ?? [])];
    const at = around.findIndex((element) => element.dataset["event"] === id);
    const near = around.find((element, index) => index > at && element.dataset["event"] !== id);
    const reason = await attempt(() => remove(id));
    if (reason) toast.error(`没有删除：${reason}`);
    else {
      next.current = near?.querySelector("button") ?? create.current;
      toast.success(`已删除“${title}”`);
    }
    return !reason;
  };

  const linesOf = (day: string) =>
    inOrder(shown.filter((item) => isOn(item, day))).map((item) => (
      <ScheduleEvent
        key={item.id}
        item={item}
        time={timeOn(item, day)}
        calendars={calendars}
        onOpen={open}
      />
    ));
  const title = viewTitle(view, day);
  return (
    <>
      <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-ui-border-default px-6 py-[7px]">
        <PeriodNav
          view={view}
          title={title}
          heading="h1"
          onToday={() => setDay(today)}
          onTurn={(step) => setDay(turn(view, day, step))}
        />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <SelectField
            prefix="日历"
            options={SCOPES}
            value={scope}
            onValueChange={setScope}
            className="w-44"
          />
          <SegmentedControl
            aria-label="看多长时间"
            options={VIEWS}
            value={view}
            onValueChange={setView}
          />
          <Button
            ref={create}
            icon={Plus}
            onClick={() => draft(nextSlot(view === "month" ? [day] : days, now))}
          >
            新建日程
          </Button>
        </div>
      </div>
      <div ref={root} className="flex min-h-0 flex-1 flex-col">
        {view === "month" ? (
          <MonthView
            month={monthOf(day)}
            today={today}
            label={`${title}的日程`}
            itemsOf={linesOf}
            onAdd={(day) => !isDismiss() && draft({ start: `${day} 10:00`, end: `${day} 11:00` })}
            onMore={reading.read}
          />
        ) : (
          <TimeGrid
            days={days}
            now={now}
            items={shown}
            calendars={calendars}
            drawing={target && !target.item ? target.span : undefined}
            canDraw={() => !isDismiss()}
            onOpen={open}
            onDraw={draft}
            onChange={change}
          />
        )}
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
      <DayDialog {...reading.props} what="日程">
        {linesOf}
      </DayDialog>
      <ScheduleCard
        opened={opened}
        calendars={calendars}
        onClose={() => setOpened(undefined)}
        onEdit={(item) => {
          setOpened(undefined);
          reading.leave(() => setTarget({ item, span: { start: item.start, end: item.end } }));
        }}
        onDelete={(item) => {
          setOpened(undefined);
          reading.leave(() => {
            setDeleting(item);
            setConfirming(true);
          });
        }}
      />
      <ScheduleDialog
        target={target}
        calendars={calendars}
        onClose={() => setTarget(undefined)}
        onSave={submit}
        // 改完可能换了地方、不在眼前了，按编号找回来
        focusAfterClose={({ item }) => (item ? find(item.id) : opener.current) ?? create.current}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        type="danger"
        title={`删除“${deleting?.title}”？`}
        description="删除后不能恢复，参加的人也看不到它了。"
        confirmLabel="删除"
        onConfirm={confirmRemove}
        focusAfterConfirm={next}
      />
    </>
  );
}
