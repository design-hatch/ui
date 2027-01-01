"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { useState } from "react";
import {
  addMonths,
  type DateLimits,
  type DateRange,
  monthOf,
  nowTime,
  overlaps,
  parseDateText,
  type RangePreset,
  rangePresets,
  today,
  within,
} from "../common/date.ts";
import { cx, mergeClasses } from "../common/lib.ts";
import { MonthView } from "../parts/calendar-month.tsx";
import { readPart } from "../parts/date-text.ts";
import { listRow } from "../parts/floating.ts";
import { TimeColumns } from "../parts/time-columns.tsx";
import { closestTime, floorTime } from "../parts/time-steps.ts";
import { useToday } from "../parts/use-today.ts";
import { useWindowWidth } from "../common/platform.tsx";

export type { DateRange, RangePreset } from "../common/date.ts";

export type CalendarBase = DateLimits & {
  /** 单独几天不能选，例如周末。选一段时只管头和尾，中间可以跨过去 */
  isDateDisabled?: (day: string) => boolean;
  /** 分钟隔几分一档，默认 5。其他分钟在日期框里直接写 */
  minuteStep?: number;
};

export type CalendarProps = CalendarBase & {
  /** 只用来排布 */
  className?: string;
} & (
    | {
        mode?: "single" | "datetime" | "time";
        /**
         * single 写 2026-12-26，datetime 写 2026-12-26 14:30，time 写 14:30。认不出来的当作没有选。
         * datetime 可以只给日子或者时间，另一半等人来点
         */
        value: string | null;
        /** 点了就叫，没有“确定” */
        onValueChange: (value: string) => void;
      }
    | {
        /** 选一段日期 */
        mode: "range";
        value: DateRange | null;
        /** 点了第二下，或者点了左侧的常用范围才叫。只点了一下就走开的不算 */
        onValueChange: (value: DateRange) => void;
        /** 左侧的常用范围，不传就是今天、最近 7 天这些，传空的就没有 */
        presets?: readonly RangePreset[];
        /** 同时露出几个月。不传时看窗口，放不下就只露一个 */
        months?: 1 | 2;
        /** 已经定下来的一头，再点一下就成一段。例如输入框里只写了开始，这时 value 给 null */
        begun?: string;
      }
  );

type Single = Extract<CalendarProps, { mode?: "single" | "datetime" | "time" }>;
type Range = Extract<CalendarProps, { mode: "range" }>;

/**
 * 日历 Calendar：选一天、日期和时间、一段日期、时间四种，一周从星期一开始，时间按 24 小时。
 * 自己没有底色和留白，放进浮层、检查器里用；要输入框的用 DateField。
 * 值都是不带时区的文字：选的是哪一天就写哪一天，换了时区也不会变成前一天
 */
export function Calendar(given: CalendarProps) {
  const props = tidy(given);
  if (props.mode === "range") return <RangePanel {...props} />;
  if (props.mode === "datetime") return <DateTimePanel {...props} />;
  if (props.mode === "time") return <TimePanel {...props} />;
  return <DayPanel {...props} />;
}

/** 外面给的先认一遍：别的写法换成统一的，认不出来就当没有，不然算不出是哪个月，一画就报错 */
function tidy(props: CalendarProps): CalendarProps {
  const { mode = "single", min, max } = props;
  const type = mode === "datetime" || mode === "time" ? mode : "date";
  const read = (text: string | null | undefined) =>
    text ? readPart(type, text, parseDateText) : null;
  const limits = { min: read(min) ?? undefined, max: read(max) ?? undefined };
  if (props.mode !== "range") return { ...props, ...limits, value: read(props.value) };
  const from = read(props.value?.from);
  const to = read(props.value?.to);
  const begun = read(props.begun) ?? undefined;
  return { ...props, ...limits, begun, value: from && to ? { from, to } : null };
}

/** 还没选时先看哪个月：这个月，超出能选的范围就看最近的 */
function firstMonth({ min, max }: DateLimits): string {
  const now = monthOf(today());
  if (min !== undefined && now < monthOf(min)) return monthOf(min);
  return max !== undefined && now > monthOf(max) ? monthOf(max) : now;
}

/**
 * 正在看哪个月（左边那个）。外面的值变了，而且现在这几个月里看不到，才翻过去；
 * 刚点的日子就在眼前，不会一点就跳
 */
function useMonth(range: DateRange | null, months: 1 | 2, limits: DateLimits) {
  const key = range ? `${range.from} ${range.to}` : "";
  const home = () => (range ? monthOf(range.from) : firstMonth(limits));
  const [state, setState] = useState(() => ({ key, month: home() }));
  if (state.key !== key) {
    const last = addMonths(state.month, months - 1);
    const seen =
      range === null || (state.month <= monthOf(range.from) && monthOf(range.from) <= last);
    setState({ key, month: seen ? state.month : home() });
  }
  return [state.month, (month: string) => setState({ key, month })] as const;
}

const oneDay = (day: string | null): DateRange | null => (day ? { from: day, to: day } : null);

function DayPanel({ value, onValueChange, min, max, isDateDisabled, className }: Single) {
  const limits = { min, max };
  const [month, setMonth] = useMonth(oneDay(value), 1, limits);
  return (
    <div className={mergeClasses("relative w-fit", className)}>
      <MonthView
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
  className,
}: Single) {
  const limits = { min, max };
  // 先点了时间、今天又不能选时，时间记在这里，等点了日子再一起写
  const [early, setEarly] = useState<string | null>(null);
  // 只给了一半时，另一半是空的
  const day = value && value.length >= 10 ? value.slice(0, 10) : null;
  const time = value?.slice(day ? 11 : 0) || early;
  const [month, setMonth] = useMonth(oneDay(day), 1, limits);
  const dayOff = (other: string) =>
    !overlaps(`${other} 00:00`, `${other} 23:59`, limits) || Boolean(isDateDisabled?.(other));
  const timeOff = (other: string | null) => (clock: string) =>
    other !== null && !within(`${other} ${clock}`, limits);
  const pickDay = (next: string) => {
    // 还没选时间就先用现在的，这一天不能选这个时间时换成最近的
    const wanted = time ?? floorTime(minuteStep, nowTime());
    const clock = closestTime(wanted, minuteStep, timeOff(next));
    if (!clock) return;
    setEarly(null);
    onValueChange(`${next} ${clock}`);
  };
  const pickTime = (next: string) => {
    // 还没选日子就当是今天
    const on = day ?? today();
    if (dayOff(on) || timeOff(on)(next)) setEarly(next);
    else onValueChange(`${on} ${next}`);
  };
  return (
    <div className={mergeClasses("relative flex w-fit gap-3", className)}>
      <MonthView
        months={1}
        month={month}
        onMonthChange={setMonth}
        selected={day}
        limits={limits}
        isDisabled={dayOff}
        onPick={pickDay}
      />
      <div className="flex border-l border-ui-border-default pl-3">
        <div className="flex w-28 flex-col gap-1">
          <div
            className={cx(
              "flex min-h-8 shrink-0 items-center px-2 font-ui-number text-ui-md font-ui-semibold select-none",
              time ? "text-ui-text-primary" : "text-ui-text-tertiary",
            )}
          >
            {time ?? "--:--"}
          </div>
          <TimeColumns value={time} onPick={pickTime} step={minuteStep} isDisabled={timeOff(day)} />
        </div>
      </div>
    </div>
  );
}

function TimePanel({ value, onValueChange, min, max, minuteStep = 5, className }: Single) {
  return (
    <div className={mergeClasses("relative flex w-28 flex-col gap-1", className)}>
      <div
        aria-hidden
        className="flex min-h-6 items-center gap-1 text-center text-ui-xs text-ui-text-tertiary select-none *:flex-1"
      >
        <span>时</span>
        <span>分</span>
      </div>
      <div className="flex h-40">
        <TimeColumns
          value={value}
          onPick={onValueChange}
          step={minuteStep}
          isDisabled={(time) => !within(time, { min, max })}
        />
      </div>
    </div>
  );
}

const ordered = (one: string, other: string): DateRange =>
  one <= other ? { from: one, to: other } : { from: other, to: one };

/** 常用范围加两个月要这么宽的窗口，再窄就只露一个月 */
const WIDE = 660;

function RangePanel({
  value,
  onValueChange,
  min,
  max,
  isDateDisabled,
  presets: given,
  months: fixed,
  begun,
  className,
}: Range) {
  const now = useToday();
  const presets = given ?? rangePresets(now);
  const wide = useWindowWidth() >= WIDE;
  const months = fixed ?? (wide ? 2 : 1);
  const limits = { min, max };
  const isOff = (day: string) => !within(day, limits) || Boolean(isDateDisabled?.(day));
  const first = begun !== undefined && !isOff(begun) ? begun : null;
  const key = value ? `${value.from} ${value.to}` : (first ?? "");
  /** 点了第一下，还没点第二下。这时外面换了值，就不要点了一半的 */
  const [half, setHalf] = useState<{ key: string; day: string } | null>(null);
  const start = half?.key === key ? half.day : first;
  const [pointed, setPointed] = useState<string | null>(null);
  const [month, setMonth] = useMonth(value ?? oneDay(first), months, limits);

  const pick = (day: string) => {
    if (start === null) {
      setHalf({ key, day });
      setPointed(day);
      return;
    }
    setHalf(null);
    onValueChange(ordered(start, day));
  };
  const shown = start === null ? value : ordered(start, pointed ?? start);
  const same = ({ range }: RangePreset) =>
    start === null && value?.from === range.from && value.to === range.to;
  const custom = start !== null || (value !== null && !presets.some(same));
  const row = cx(listRow, months === 1 && "w-auto!");
  // 高对比度下看不出底色，给选中的描边
  const lit = cx(
    "bg-ui-brand-muted font-ui-medium text-ui-brand-text",
    "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
  );
  return (
    <div
      className={mergeClasses("relative flex w-fit gap-3", months === 1 && "flex-col", className)}
    >
      {presets.length > 0 && (
        <div
          role="group"
          aria-label="常用范围"
          className={cx(
            "flex border-ui-border-default",
            // 只露一个月时排在上面，不能把面板撑宽
            months === 2
              ? "shrink-0 flex-col border-r pr-3 *:w-28!"
              : "w-0 min-w-full flex-wrap border-b pb-2",
          )}
        >
          {presets.map((preset) => (
            <BaseButton
              key={preset.label}
              aria-pressed={same(preset)}
              disabled={isOff(preset.range.from) || isOff(preset.range.to)}
              onClick={() => {
                setHalf(null);
                onValueChange(preset.range);
              }}
              className={cx(row, same(preset) ? lit : "not-data-disabled:text-ui-text-primary")}
            >
              {preset.label}
            </BaseButton>
          ))}
          {/* 不是按钮，只说明现在选的和上面几个都不一样 */}
          <span
            aria-hidden={!custom || undefined}
            className={cx(
              "flex min-h-8 items-center rounded-ui-md px-2 text-ui-sm select-none",
              custom ? lit : "text-ui-text-primary",
            )}
          >
            自定义
          </span>
        </div>
      )}
      <MonthView
        range
        months={months}
        month={month}
        onMonthChange={setMonth}
        selected={shown}
        chosen={key}
        limits={limits}
        isDisabled={isOff}
        onPick={pick}
        onPoint={setPointed}
      />
      <span role="status" className="sr-only">
        {start !== null && `已经选了 ${start}，再选另一头的日期`}
      </span>
    </div>
  );
}
