"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { createContext, use, useEffect, useRef, useState } from "react";
import {
  type DayButtonProps,
  DayPicker,
  type DayPickerProps,
  type DayProps,
  type MonthCaptionProps,
} from "react-day-picker";
import { zhCN } from "react-day-picker/locale/zh-CN";
import {
  addMonths,
  type DateLimits,
  dateOf,
  type DateRange,
  dayOf,
  endOfMonth,
  monthOf,
  monthTitle,
  today,
} from "@/components/ui/date";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner, focusOuter, layer } from "@/components/ui/lib";

// 日历 Calendar 里的月历，不单独对外

/** 标题 32、间隔 4、星期 24、间隔 4，下面每周 32，周和周隔 4 */
const HEAD = 64;
const WEEK = 36;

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
  /** 选的是一段 */
  range?: boolean;
  limits: DateLimits;
  isDisabled: (day: string) => boolean;
  onPick: (day: string) => void;
  /** 鼠标或键盘停到了哪一天，离开时是 null */
  onPoint?: (day: string | null) => void;
};

/**
 * 月历。键盘和读屏由 react-day-picker 负责：方向键移动，Home、End 到这一周的头尾，
 * Page Up、Page Down 翻月，按住 Shift 翻年
 */
export function MonthView({
  months,
  month,
  onMonthChange,
  selected,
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
  // Tab 停在焦点待过的那一天。翻月以后日历库会另外留一个，变成两个能停的地方，所以自己记
  const view = `${month} ${months}`;
  const [held, setHeld] = useState<{ view: string; day: string; cell: string } | null>(null);
  const stop = held?.view === view && !isDisabled(held.day) ? held.cell : null;
  const canGo = (step: -1 | 1) =>
    step < 0
      ? limits.min === undefined || month > monthOf(limits.min)
      : limits.max === undefined || last < monthOf(limits.max);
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
        stop,
        hold: (day, cell) => setHeld({ view, day, cell }),
      }}
    >
      <div
        style={{ minHeight: HEAD + most * WEEK - 4 }}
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
          today={dateOf(today())}
          disabled={(date) => isDisabled(dayOf(date))}
          showOutsideDays
          hideNavigation
          components={PARTS}
          classNames={LOOKS}
          onDayClick={(date, { disabled }) => {
            if (disabled) return;
            const day = dayOf(date);
            // 点了没露出来的月份里的日子，就翻到那个月
            const own = monthOf(day);
            if (own < month) onMonthChange(own);
            else if (own > last) onMonthChange(addMonths(own, 1 - months));
            onPick(day);
          }}
          onDayMouseEnter={(date) => onPoint?.(dayOf(date))}
          onDayFocus={(date) => onPoint?.(dayOf(date))}
        />
      </div>
    </Months.Provider>
  );
}

type MonthsValue = {
  /** 露出来的第一个月和最后一个月，箭头只画在外侧 */
  first: string;
  last: string;
  canGo: (step: -1 | 1) => boolean;
  go: (step: -1 | 1) => void;
  /** Tab 停在哪一格，没有时听日历库的 */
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
  tabIndex,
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
  const solid = !outside && Boolean(modifiers["selected"]) && !modifiers["range_middle"];
  return (
    <button
      {...rest}
      type="button"
      ref={button}
      tabIndex={stop === null ? tabIndex : cell === stop ? 0 : -1}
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
              "bg-ui-brand-solid forced-colors:border",
            )
          : cx(
              layer,
              focusInner,
              !off && "hover:after:bg-ui-bg-hover",
              now && "border border-ui-border-selected font-semibold after:-inset-px",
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
