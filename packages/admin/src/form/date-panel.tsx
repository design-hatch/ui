"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { type ReactNode, useState, useSyncExternalStore } from "react";
import { Button } from "../basic/button.tsx";
import { Calendar } from "../parts/calendar.tsx";
import {
  addMonths,
  type DateLimits,
  type DateRange,
  type DateType,
  daysIn,
  monthOf,
  overlaps,
  type RangePreset,
  rangePresets,
  today,
  within,
} from "../common/date.ts";
import { listRow } from "../parts/floating.ts";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { closest, MonthGrid } from "../parts/month-grid.tsx";
import { closestTime, nowByStep, TimeColumns } from "../parts/time-columns.tsx";

export type { DateRange, RangePreset } from "../common/date.ts";

export type DatePanelBase = DateLimits & {
  /** 单独几天不能选，例如周末。选一段时只管头和尾，中间可以跨过去。month 给的是 2026-12 这样的月份 */
  isDateDisabled?: (day: string) => boolean;
  /** datetime、time 的分钟隔几分一个 */
  minuteStep?: number;
  /** 要点确定才生效的，底部的几个按钮 */
  todayLabel?: string;
  cancelLabel?: string;
  confirmLabel?: string;
};

export type DatePanelProps = DatePanelBase & {
  /** 点了“取消”。没点确定的改动已经丢掉了 */
  onCancel?: () => void;
  /** 只用来排布 */
  className?: string;
} & (
    | {
        /** date、month 点了就生效，datetime、time 要点确定 */
        type?: DateType;
        /** date 写 2026-12-26，datetime 写 2026-12-26 14:30，month 写 2026-12，time 写 14:30 */
        value: string | null;
        onValueChange: (value: string) => void;
      }
    | {
        /** 选一段日期。点快捷项直接生效，自己选的要点确定 */
        type: "range";
        value: DateRange | null;
        onValueChange: (value: DateRange) => void;
        /** 快捷项，不传就是今天、近 7 天这些，传空的就没有 */
        presets?: readonly RangePreset[];
        /** 同时露出几个月。不传时，屏幕窄就只露一个 */
        months?: 1 | 2;
      }
  );

/**
 * 日期面板 DatePanel：日期、日期和时间、一段日期、月份、时间五种，一周从星期一开始。
 * 面板自己没有底色和影子，放进浮层或卡片里用；要输入框的用 DateField。
 * 值都是不带时区的文字：选的是哪一天就写哪一天，换了时区也不会变成前一天
 */
export function DatePanel(props: DatePanelProps) {
  if (props.type === "range") return <RangePanel {...props} />;
  if (props.type === "datetime") return <DateTimePanel {...props} />;
  if (props.type === "month") return <MonthPanel {...props} />;
  if (props.type === "time") return <TimePanel {...props} />;
  return <DayPanel {...props} />;
}

type Single = Extract<DatePanelProps, { type?: DateType }>;
type Range = Extract<DatePanelProps, { type: "range" }>;

/** 没点确定的先记在这里。外面的 value 变了，就丢掉重新来 */
function useDraft<Draft>(initial: Draft, value: unknown) {
  const key = JSON.stringify([value, initial]);
  const [state, setState] = useState({ key, draft: initial });
  if (state.key !== key) setState({ key, draft: initial });
  return [
    state.key === key ? state.draft : initial,
    (draft: Draft) => setState({ key, draft }),
  ] as const;
}

function DayPanel({ value, onValueChange, min, max, isDateDisabled, className }: Single) {
  const limits = { min, max };
  const [month, setMonth] = useDraft(monthOf(value ?? closest(monthOf(today()), limits)), value);
  return (
    <div className={mergeClasses("w-fit", className)}>
      <Calendar
        months={1}
        month={month}
        onMonthChange={setMonth}
        selected={value}
        limits={limits}
        isDisabled={(day) => !within(day, limits) || Boolean(isDateDisabled?.(day))}
        onPick={onValueChange}
      />
    </div>
  );
}

function DateTimePanel({
  value,
  onValueChange,
  min,
  max,
  isDateDisabled,
  minuteStep = 5,
  onCancel,
  todayLabel = "今天",
  cancelLabel,
  confirmLabel,
  className,
}: Single) {
  const limits = { min, max };
  const [draft, setDraft] = useDraft(
    {
      day: value?.slice(0, 10) ?? null,
      time: value?.slice(11) ?? null,
    },
    value,
  );
  const [month, setMonth] = useDraft(monthOf(value ?? closest(monthOf(today()), limits)), value);
  const dayOff = (day: string) =>
    !overlaps(`${day} 00:00`, `${day} 23:59`, limits) || Boolean(isDateDisabled?.(day));
  const timeOff = (day: string | null) => (time: string) =>
    day !== null && !within(`${day} ${time}`, limits);
  const pickDay = (day: string) => {
    // 还没选时间就先用现在的，这一天不能选这个时间时换成最近的
    const time = closestTime(draft.time ?? nowByStep(minuteStep), minuteStep, timeOff(day));
    setDraft({ day, time });
  };
  const { day, time } = draft;
  const ready = day !== null && time !== null && !dayOff(day) && !timeOff(day)(time);
  return (
    <div className={mergeClasses("w-fit max-w-full", className)}>
      <div className="flex">
        <Calendar
          months={1}
          month={month}
          onMonthChange={setMonth}
          selected={day}
          limits={limits}
          isDisabled={dayOff}
          onPick={pickDay}
        />
        <div className="flex min-w-0 border-l border-ui-border-default">
          <TimeColumns
            value={time}
            onPick={(next) => setDraft({ day, time: next })}
            step={minuteStep}
            isDisabled={timeOff(day)}
          />
        </div>
      </div>
      <Foot
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
        onCancel={() => {
          setDraft({ day: value?.slice(0, 10) ?? null, time: value?.slice(11) ?? null });
          onCancel?.();
        }}
        onConfirm={ready ? () => onValueChange(`${day} ${time}`) : undefined}
      >
        <BaseButton
          disabled={dayOff(today())}
          onClick={() => {
            pickDay(today());
            setMonth(monthOf(today()));
          }}
          className={cx(
            "relative rounded-ui-xs text-ui-xs font-ui-medium text-ui-brand-text after:absolute after:-inset-1.5 data-disabled:text-ui-text-disabled",
            focusOuter,
          )}
        >
          {todayLabel}
        </BaseButton>
      </Foot>
    </div>
  );
}

/** 起止在两个月里时，左边是开始的那个月；在同一个月里时放在右边，左边是上个月 */
function leftMonth(range: DateRange | null, months: 1 | 2, limits: DateLimits): string {
  const end = range ? monthOf(range.to) : closest(monthOf(today()), limits);
  if (range && monthOf(range.from) !== end) return monthOf(range.from);
  return addMonths(end, 1 - months);
}

function RangePanel({
  value,
  onValueChange,
  min,
  max,
  isDateDisabled,
  presets = rangePresets(),
  months: fixed,
  onCancel,
  cancelLabel,
  confirmLabel,
  className,
}: Range) {
  const wide = useWide();
  const months = fixed ?? (wide ? 2 : 1);
  const limits = { min, max };
  const [draft, setDraft] = useDraft(value, value);
  /** 点了第一下，还没点第二下 */
  const [start, setStart] = useDraft<string | null>(null, value);
  const [pointed, setPointed] = useState<string | null>(null);
  const [month, setMonth] = useDraft(leftMonth(value, months, limits), value);

  const isOff = (day: string) => !within(day, limits) || Boolean(isDateDisabled?.(day));
  const pick = (day: string) => {
    if (start === null) {
      setStart(day);
      setPointed(day);
      setDraft(null);
      return;
    }
    setStart(null);
    setDraft(ordered(start, day));
  };
  const shown = start === null ? draft : ordered(start, pointed ?? start);
  const reset = () => {
    setStart(null);
    setDraft(value);
  };
  return (
    <div className={mergeClasses("w-fit max-w-full", className)}>
      <div className={cx("flex", months === 1 && "flex-col")}>
        {presets.length > 0 && (
          <div
            role="group"
            aria-label="快捷选择"
            className={cx(
              "flex border-ui-border-default",
              // 只露一个月时排在上面，不能把面板撑宽
              months === 2
                ? "w-30 shrink-0 flex-col gap-0.5 border-r px-2 py-3"
                : "w-0 min-w-full flex-wrap gap-0.5 border-b p-2",
            )}
          >
            {presets.map(({ label, range }) => {
              const on = start === null && draft?.from === range.from && draft.to === range.to;
              return (
                <BaseButton
                  key={label}
                  aria-pressed={on}
                  disabled={isOff(range.from) || isOff(range.to)}
                  onClick={() => {
                    reset();
                    onValueChange(range);
                  }}
                  className={cx(
                    listRow,
                    months === 1 && "w-auto!",
                    on
                      ? "bg-ui-brand-muted font-ui-medium text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
                      : "not-data-disabled:text-ui-text-primary",
                  )}
                >
                  {label}
                </BaseButton>
              );
            })}
          </div>
        )}
        <Calendar
          range
          months={months}
          month={month}
          onMonthChange={setMonth}
          selected={shown}
          limits={limits}
          isDisabled={isOff}
          onPick={pick}
          onPoint={setPointed}
        />
      </div>
      <Foot
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
        onCancel={() => {
          reset();
          onCancel?.();
        }}
        onConfirm={draft && start === null ? () => onValueChange(draft) : undefined}
      >
        <span role="status" className="text-ui-xs text-ui-text-secondary">
          {start !== null
            ? "请选择结束日期"
            : draft
              ? `已选 ${daysIn(draft).toLocaleString("en-US")} 天`
              : "请选择开始日期"}
        </span>
      </Foot>
    </div>
  );
}

const ordered = (one: string, other: string): DateRange =>
  one <= other ? { from: one, to: other } : { from: other, to: one };

function MonthPanel({ value, onValueChange, min, max, isDateDisabled, className }: Single) {
  const limits = { min, max };
  return (
    <div className={mergeClasses("w-fit", className)}>
      <MonthGrid
        value={value}
        onPick={onValueChange}
        limits={limits}
        isDisabled={(month) => !within(month, limits) || Boolean(isDateDisabled?.(month))}
      />
    </div>
  );
}

function TimePanel({
  value,
  onValueChange,
  min,
  max,
  minuteStep = 5,
  confirmLabel = "确定",
  className,
}: Single) {
  const [draft, setDraft] = useDraft(value, value);
  const off = (time: string) => !within(time, { min, max });
  return (
    <div className={mergeClasses("w-fit", className)}>
      <div className="flex h-62">
        <TimeColumns divided value={draft} onPick={setDraft} step={minuteStep} isDisabled={off} />
      </div>
      <div className="flex justify-end border-t border-ui-border-default p-2">
        <Button
          size="sm"
          disabled={draft === null || off(draft)}
          onClick={() => draft && onValueChange(draft)}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}

type FootProps = Pick<DatePanelBase, "cancelLabel" | "confirmLabel"> & {
  children: ReactNode;
  onCancel: () => void;
  onConfirm: (() => void) | undefined;
};

/** 要点确定才生效的面板底部。onConfirm 没有时，确定不能点 */
function Foot({
  children,
  onCancel,
  onConfirm,
  cancelLabel = "取消",
  confirmLabel = "确定",
}: FootProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-ui-border-default px-3 py-2">
      {children}
      <span className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button size="sm" disabled={!onConfirm} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </span>
    </div>
  );
}

// 和 Tailwind 的 md 一样宽：放得下快捷项和两个月
const WIDE = "(width >= 48rem)";
const watchWide = (update: () => void) => {
  const query = matchMedia(WIDE);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};
const useWide = () =>
  useSyncExternalStore(
    watchWide,
    () => matchMedia(WIDE).matches,
    () => true,
  );
