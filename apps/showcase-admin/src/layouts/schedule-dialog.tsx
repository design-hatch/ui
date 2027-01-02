import { useRef } from "react";
import { DateField } from "@ui/admin/date-field";
import { SelectField } from "@ui/admin/select-field";
import { Switch } from "@ui/admin/switch";
import { TextArea } from "@ui/admin/text-area";
import { TextField } from "@ui/admin/text-field";
import type { Request } from "./attempt";
import { atMost, need, type Rules } from "./form-check.ts";
import { FormDialog, useOpened } from "./form-dialog";
import type { ScheduleBrief, ScheduleCalendar, ScheduleItem } from "./schedule-item";
import { isAllDay, type Span, startAt, toAllDay, toTimed } from "./schedule-time.ts";
import { FormField, Pair, useForm } from "./use-form";

/** 正在做什么：在哪一段时间新建，还是改哪一件 */
export type ScheduleTarget = { item?: ScheduleItem; span: Span };

type Form = {
  title: string;
  allDay: boolean;
  /** 全天的只有日期。写错、清空时是 null */
  start: string | null;
  end: string | null;
  calendar: string;
  location: string;
  note: string;
};
const RULES: Rules<Form> = {
  title: (title) => need("请写日程名称")(title) ?? atMost(title.trim(), 40, "日程名称"),
  start: need("请选择开始时间"),
  end: (end, { start, allDay }) => {
    if (!end || !start) return need("请选择结束时间")(end);
    if (allDay) return end < start ? "结束日期不能早于开始日期" : undefined;
    return end <= start ? "结束时间要晚于开始时间" : undefined;
  },
  location: (location) => atMost(location.trim(), 40, "地点"),
  note: (note) => atMost(note, 200, "备注"),
};

const formOf = ({ item, span }: ScheduleTarget, calendars: readonly ScheduleCalendar[]): Form => ({
  title: item?.title ?? "",
  allDay: isAllDay(span),
  start: span.start,
  end: span.end,
  calendar: item?.calendar ?? calendars.find(({ owner }) => owner === "me")?.id ?? "",
  location: item?.location ?? "",
  note: item?.note ?? "",
});

/** 新建和编辑日程。改了开始时间，结束跟着挪，长短不变 */
export function ScheduleDialog({
  target,
  calendars,
  onClose,
  onSave,
  focusAfterClose,
}: {
  /** 没有时是关着的 */
  target: ScheduleTarget | undefined;
  calendars: readonly ScheduleCalendar[];
  onClose: () => void;
  /** 没成功时返回原因，写在对话框里 */
  onSave: Request<[target: ScheduleTarget, brief: ScheduleBrief]>;
  focusAfterClose: (target: ScheduleTarget) => HTMLElement | null | undefined;
}) {
  const form = useForm<Form>({
    initial: formOf({ span: { start: "", end: "" } }, calendars),
    rules: RULES,
  });
  /** 拨到“全天”之前是几点到几点，拨回来还用它 */
  const timed = useRef<Span>(undefined);
  const shown = useOpened(target, (next) => {
    timed.current = undefined;
    form.reset(formOf(next, calendars));
  });
  const { values, set } = form;
  const { allDay, start, end } = values;

  const switchDay = (next: boolean) => {
    // 两个日期框都会换新的，写错的那几个字没有了，错误也要去掉
    form.unreadable("start")(null);
    form.unreadable("end")(null);
    if (!start || !end) return set({ allDay: next, start: null, end: null });
    const span = { start, end };
    if (next) {
      timed.current = span;
      return set({ allDay: true, ...toAllDay(span) });
    }
    const clock = {
      from: timed.current?.start.slice(11) ?? "10:00",
      to: timed.current?.end.slice(11) ?? "11:00",
    };
    set({ allDay: false, ...toTimed(span, clock) });
  };
  const type = allDay ? "date" : "datetime";
  return (
    <FormDialog
      open={target !== undefined}
      title={shown?.item ? "编辑日程" : "新建日程"}
      submitLabel={shown?.item ? "保存" : "新建"}
      dirty={
        shown !== undefined && JSON.stringify(values) !== JSON.stringify(formOf(shown, calendars))
      }
      check={() => form.check()}
      onSubmit={async () => {
        // 检查过了，这两项都有值
        if (!shown || !start || !end) return undefined;
        const { title, calendar, location, note } = values;
        const brief = {
          title: title.trim(),
          start,
          end,
          calendar,
          location: location.trim() || undefined,
          note: note.trim() || undefined,
        };
        return (await onSave(shown, brief)) || undefined;
      }}
      onClose={onClose}
      focusAfterClose={() => shown && focusAfterClose(shown)}
    >
      <FormField form={form} name="title" label="日程名称" required>
        <TextField
          placeholder="例如：方案评审"
          value={values.title}
          onValueChange={(title) => set({ title })}
        />
      </FormField>
      <Pair>
        <FormField form={form} name="start" label="开始" required>
          <DateField
            key={type}
            type={type}
            value={start}
            onValueChange={(next) =>
              set({ start: next, ...(next && start && end && startAt({ start, end }, next)) })
            }
            onInvalid={form.unreadable("start")}
          />
        </FormField>
        <FormField form={form} name="end" label="结束" required>
          <DateField
            key={type}
            type={type}
            value={end}
            onValueChange={(next) => set({ end: next })}
            onInvalid={form.unreadable("end")}
          />
        </FormField>
      </Pair>
      <label className="flex w-fit items-center gap-2 text-ui-md text-ui-text-primary">
        <Switch size="sm" checked={allDay} onCheckedChange={switchDay} aria-label="全天" />
        全天
      </label>
      <Pair>
        <FormField form={form} name="calendar" label="日历" required>
          <SelectField
            options={calendars.map(({ id, name }) => ({ value: id, label: name }))}
            value={values.calendar}
            onValueChange={(calendar) => set({ calendar })}
          />
        </FormField>
        <FormField form={form} name="location" label="地点">
          <TextField
            placeholder="会议室，或者线上"
            value={values.location}
            onValueChange={(location) => set({ location })}
          />
        </FormField>
      </Pair>
      <FormField form={form} name="note" label="备注">
        <TextArea
          placeholder="要准备什么，带上什么"
          max={200}
          value={values.note}
          onValueChange={(note) => set({ note })}
        />
      </FormField>
    </FormDialog>
  );
}
