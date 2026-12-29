"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { createContext, type KeyboardEvent, use, useEffect, useRef, useState } from "react";
import {
  type DayButtonProps,
  DayPicker,
  type DayPickerProps,
  type DayProps,
  type MonthCaptionProps,
} from "react-day-picker";
import { zhCN } from "react-day-picker/locale/zh-CN";
import {
  addDays,
  addMonths,
  type DateLimits,
  dateOf,
  type DateRange,
  dayOf,
  endOfMonth,
  monthOf,
  monthTitle,
} from "@/components/ui/date";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner, focusOuter, layer } from "@/components/ui/lib";
import { nearestDay } from "@/components/ui/parts/nearest-day";
import { useToday } from "@/components/ui/parts/use-today";

// 日历 Calendar 里的月历，不单独对外

/** 标题 32、间隔 4、星期 24、间隔 4，下面每周 32，周和周隔 4 */
const HEAD = 64;
const WEEK = 36;
const tall = (weeks: number) => HEAD + weeks * WEEK - 4;

/**
 * 写在浮层上，里面的月历一开始就留够 6 周的高度。浮层在输入框上方时用：它是下边不动，
 * 翻到 6 周的月份时箭头会往上跑，连着点就点空了
 */
export const TALLEST = { "--calendar-month-height": `${tall(6)}px` };

/** 这个月排几周，从星期一开始 */
export function weeksIn(month: string): number {
  const before = (dateOf(`${month}-01`).getDay() + 6) % 7;
  return Math.ceil((before + Number(endOfMonth(month).slice(8))) / 7);
}

export type MonthViewProps = {
  months: 1 | 2;
  /** 左边那个月，例如 2026-12 */
  month: string;
  onMonthChange: (month: string) => void;
  /** 选中的那一天，或者一段 */
  selected: string | DateRange | null;
  /** 外面的值，换了以后 Tab 就停到新的那一天。选一段时写成“头 尾”，不算鼠标正指着的 */
  chosen?: string;
  /** 选的是一段 */
  range?: boolean;
  limits: DateLimits;
  isDisabled: (day: string) => boolean;
  onPick: (day: string) => void;
  /** 鼠标或键盘停到了哪一天，离开时是 null */
  onPoint?: (day: string | null) => void;
};

/** 翻几个月的键：Page Up、Page Down，还有按住 Shift 的左右。再按住 Shift 或者换成上下就是一年 */
function monthsBy({ key, shiftKey }: KeyboardEvent): number {
  const pages: Record<string, number> = { PageUp: -1, PageDown: 1 };
  const arrows: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -12,
    ArrowDown: 12,
  };
  return (pages[key] ?? 0) * (shiftKey ? 12 : 1) || (shiftKey ? (arrows[key] ?? 0) : 0);
}

const daysFrom = (start: string, count: number) =>
  Array.from({ length: count }, (_, index) => addDays(start, index));
const daysOf = (month: string) => daysFrom(`${month}-01`, Number(endOfMonth(month).slice(8)));

/**
 * 月历。方向键移动和读屏由 react-day-picker 负责；Home、End 到这一周的头尾，
 * Page Up、Page Down 翻月，按住 Shift 翻年，这几个自己来
 */
export function MonthView({
  months,
  month,
  onMonthChange,
  selected,
  chosen = typeof selected === "string" ? selected : "",
  range = false,
  limits,
  isDisabled,
  onPick,
  onPoint,
}: MonthViewProps) {
  const last = addMonths(month, months - 1);
  // 有的月 5 周、有的 6 周。翻到过 6 周的以后就一直留着那么高，不然连着点箭头时面板会上下跳
  const weeks = Math.max(weeksIn(month), weeksIn(last));
  const [most, setMost] = useState(weeks);
  if (weeks > most) setMost(weeks);
  const now = useToday();
  // Tab 停在哪一格。日历库只认得上次停过的，值换了还停在旧的那天，翻月以后又会多留一个，所以自己记：
  // 先是焦点待过的那一天，值换了就是新选中的，没有就是今天，再没有是第一个能选的
  const view = `${month} ${months}`;
  const [held, setHeld] = useState<Held | null>(null);
  const picked = chosen.split(" ");
  const findStop = () => {
    if (
      held?.view === view &&
      (held.of === chosen || picked.includes(held.day)) &&
      !isDisabled(held.day)
    )
      return held.cell;
    const shown = months === 1 ? daysOf(month) : [...daysOf(month), ...daysOf(last)];
    const day =
      [picked[0], now].find((day) => day && shown.includes(day) && !isDisabled(day)) ??
      shown.find((day) => !isDisabled(day));
    return day ? `${monthOf(day)} ${day}` : null;
  };
  const canGo = (step: -1 | 1) =>
    step < 0
      ? limits.min === undefined || month > monthOf(limits.min)
      : limits.max === undefined || last < monthOf(limits.max);
  /** 露出这个月，已经看得到就不动 */
  const show = (own: string) => {
    if (own < month) onMonthChange(own);
    else if (own > last) onMonthChange(addMonths(own, 1 - months));
  };

  // 日历库翻月时碰到不能选的那天，会按同样的步子接着跳，整个月都跳过去，或者停着不动
  const root = useRef<HTMLDivElement>(null);
  /** 翻过去以后焦点要停到哪一天 */
  const [goal, setGoal] = useState<{ day: string } | null>(null);
  useEffect(() => {
    if (!goal) return;
    const cell = `td[data-day="${goal.day}"]:not([data-outside]) button`;
    root.current?.querySelector<HTMLElement>(cell)?.focus();
  }, [goal]);
  const onKeys = (event: KeyboardEvent) => {
    const at = (event.target as Element).closest("td[data-day]")?.getAttribute("data-day");
    const by = monthsBy(event);
    if (!at || !(by || event.key === "Home" || event.key === "End")) return;
    event.preventDefault();
    event.stopPropagation();
    if (!by) {
      const monday = addDays(at, -((dateOf(at).getDay() + 6) % 7));
      const week = daysFrom(monday, 7);
      const day = nearestDay(week, week.at(event.key === "End" ? 6 : 0) ?? at, isDisabled);
      if (day) goTo(day);
      return;
    }
    // 翻过了头就停在最早、最晚的那个月
    let to = addMonths(monthOf(at), by);
    if (limits.min !== undefined && to < monthOf(limits.min)) to = monthOf(limits.min);
    if (limits.max !== undefined && to > monthOf(limits.max)) to = monthOf(limits.max);
    const days = daysOf(to);
    const day = nearestDay(days, `${to}-${at.slice(8)}`, isDisabled);
    if (day) return goTo(day);
    // 这个月一天都不能选：停在箭头上再翻过去，还能接着翻。先挪焦点，日历库才知道已经离开日子了，
    // 不然翻到能选的月份时它会把焦点抢回去，连着按回车就选中了
    root.current?.querySelector<HTMLElement>(`[data-go="${by < 0 ? -1 : 1}"]`)?.focus();
    show(to);
  };
  const goTo = (day: string) => {
    show(monthOf(day));
    setGoal({ day });
  };

  const ends =
    typeof selected === "string" ? { from: selected, to: selected } : (selected ?? undefined);
  const from = ends && dateOf(ends.from);
  const to = ends && dateOf(ends.to);
  // 选中了什么由面板说了算，这里只用来画和念，所以 onSelect 什么都不做
  const selection: DayPickerProps = range
    ? { mode: "range", selected: from && { from, to }, onSelect: () => {} }
    : { mode: "single", selected: from, onSelect: () => {} };
  return (
    <Months.Provider
      value={{
        first: month,
        last,
        canGo,
        go: (step) => onMonthChange(addMonths(month, step)),
        stop: findStop(),
        hold: (day, cell) => setHeld({ view, day, cell, of: chosen }),
      }}
    >
      <div
        ref={root}
        onKeyDownCapture={onKeys}
        style={{ minHeight: `max(${tall(most)}px, var(--calendar-month-height, 0px))` }}
        onPointerLeave={() => onPoint?.(null)}
        className="shrink-0"
      >
        <DayPicker
          {...selection}
          locale={zhCN}
          weekStartsOn={1}
          numberOfMonths={months}
          month={dateOf(`${month}-01`)}
          onMonthChange={(date) => onMonthChange(monthOf(dayOf(date)))}
          today={dateOf(now)}
          disabled={(date) => isDisabled(dayOf(date))}
          showOutsideDays
          hideNavigation
          components={PARTS}
          classNames={LOOKS}
          onDayClick={(date, { disabled }) => {
            if (disabled) return;
            const day = dayOf(date);
            // 点了没露出来的月份里的日子，就翻到那个月
            show(monthOf(day));
            onPick(day);
          }}
          onDayMouseEnter={(date) => onPoint?.(dayOf(date))}
          onDayFocus={(date) => onPoint?.(dayOf(date))}
        />
      </div>
    </Months.Provider>
  );
}

/** 焦点待过的那一天，of 是当时外面的值 */
type Held = { view: string; day: string; cell: string; of: string };

type MonthsValue = {
  /** 露出来的第一个月和最后一个月，箭头只画在外侧 */
  first: string;
  last: string;
  canGo: (step: -1 | 1) => boolean;
  go: (step: -1 | 1) => void;
  /** Tab 停在哪一格，一天都不能选时没有 */
  stop: string | null;
  hold: (day: string, cell: string) => void;
};
const Months = createContext<MonthsValue>({
  first: "",
  last: "",
  canGo: () => false,
  go: () => {},
  stop: null,
  hold: () => {},
});

function MonthCaption({ calendarMonth }: MonthCaptionProps) {
  const { first, last, canGo, go } = use(Months);
  const month = monthOf(dayOf(calendarMonth.date));
  const arrow = (step: -1 | 1) => (
    <IconButton
      size="sm"
      data-go={step}
      icon={step < 0 ? ChevronLeft : ChevronRight}
      label={step < 0 ? "上个月" : "下个月"}
      tooltip={false}
      // 翻到头变成禁用时，焦点还留在上面
      disabled={!canGo(step)}
      focusableWhenDisabled
      onClick={() => go(step)}
    />
  );
  return (
    <div className="flex min-h-8 items-center gap-1 pr-1 pl-2">
      <span
        role="status"
        className="min-w-0 flex-1 text-ui-md font-semibold text-ui-text-primary select-none"
      >
        {monthTitle(month)}
      </span>
      {month === first && arrow(-1)}
      {month === last && arrow(1)}
    </div>
  );
}

/** 日期格 DayCell。一段里的格子整格有底色，连成一条 */
function Day({ day: { outside }, modifiers, className: _, ...rest }: DayProps) {
  const start = Boolean(modifiers["range_start"]);
  const end = Boolean(modifiers["range_end"]);
  const band = !outside && (start !== end || Boolean(modifiers["range_middle"]));
  return (
    <td
      {...rest}
      className={cx(
        "size-8 p-0",
        band && "bg-ui-brand-muted",
        band && start && "rounded-l-ui-md",
        band && end && "rounded-r-ui-md",
      )}
    />
  );
}

function DayButton({
  day: { outside, date, displayMonth },
  modifiers,
  className: _,
  onFocus,
  ...rest
}: DayButtonProps) {
  const { stop, hold } = use(Months);
  const day = dayOf(date);
  // 同一天在两个月里各有一格
  const cell = `${monthOf(dayOf(displayMonth))} ${day}`;
  const button = useRef<HTMLButtonElement>(null);
  const focused = Boolean(modifiers["focused"]);
  useEffect(() => {
    if (focused) button.current?.focus();
  }, [focused]);
  const off = Boolean(modifiers["disabled"]);
  const now = !outside && Boolean(modifiers["today"]);
  const middle = !outside && Boolean(modifiers["range_middle"]);
  const solid = !outside && Boolean(modifiers["selected"]) && !middle;
  return (
    <button
      {...rest}
      type="button"
      ref={button}
      tabIndex={cell === stop ? 0 : -1}
      onFocus={(event) => {
        hold(day, cell);
        onFocus?.(event);
      }}
      className={cx(
        "flex size-8 cursor-default items-center justify-center rounded-ui-md font-ui-number text-ui-sm select-none",
        solid
          ? // 底色和描边一样，要隔开才看得见。格子挨着，描边压在旁边的上面
            cx(
              focusOuter,
              "relative font-semibold text-ui-brand-on-solid focus-visible:z-1",
              // 高对比度下品牌色没了，换成系统的选中色，不然和今天那一格分不出来
              "bg-ui-brand-solid forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:outline-[color:CanvasText] forced-colors:forced-color-adjust-none",
            )
          : cx(
              layer,
              focusInner,
              !off && "hover:after:bg-ui-bg-hover",
              // 悬停的那一层从描边里面算起，往外放 1 才盖满整格
              now && "border border-ui-border-selected font-semibold after:-inset-px!",
              // 高对比度下一段的底色没了，用上下两条边连起来
              middle && "forced-colors:rounded-none forced-colors:border-y",
              off
                ? "text-ui-text-disabled opacity-60"
                : outside
                  ? "text-ui-text-disabled"
                  : now
                    ? "text-ui-brand-text"
                    : "text-ui-text-primary",
            ),
      )}
    />
  );
}

const PARTS = { MonthCaption, Day, DayButton };

const LOOKS = {
  months: "flex gap-3",
  month: "flex flex-col gap-1",
  // 周和周之间隔 4。表格的间距在头尾也有，用负的外边距收回去
  month_grid: "-my-1 border-separate border-spacing-x-0 border-spacing-y-1",
  weekday: "h-6 w-8 p-0 text-ui-xs font-normal text-ui-text-tertiary select-none",
};
