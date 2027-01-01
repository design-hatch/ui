"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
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
  monthOf,
  monthTitle,
  today,
} from "../common/date.ts";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, focusOuter, layer } from "../common/lib.ts";

export type PanelHeadProps = {
  title: string;
  /** 一次翻一个月还是一年 */
  unit: "个月" | "年";
  canGo: (step: -1 | 1) => boolean;
  onGo: (step: -1 | 1) => void;
};

/** 月历、月份上面的一行：标题，两边是前一个、后一个 */
export function PanelHead({ title, unit, canGo, onGo }: PanelHeadProps) {
  const arrow = (step: -1 | 1) => (
    <IconButton
      size="sm"
      icon={step < 0 ? ChevronLeft : ChevronRight}
      label={`${step < 0 ? "上" : "下"}${unit === "年" ? "一" : ""}${unit}`}
      tooltip={false}
      // 翻到头变成禁用时，焦点还留在上面
      disabled={!canGo(step)}
      focusableWhenDisabled
      onClick={() => onGo(step)}
    />
  );
  return (
    <div className="flex h-8 items-center justify-between">
      {arrow(-1)}
      <span role="status" className="text-ui-md font-ui-semibold text-ui-text-primary">
        {title}
      </span>
      {arrow(1)}
    </div>
  );
}

export type CalendarProps = {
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
  /** 鼠标或键盘停到了哪一天 */
  onPoint?: (day: string) => void;
};

/**
 * 月历，用在日期面板里。键盘和读屏由 react-day-picker 负责：方向键移动，Home、End 到这一周的头尾，
 * PageUp、PageDown 翻月，按住 Shift 翻年
 */
export function Calendar({
  months,
  month,
  onMonthChange,
  selected,
  range = false,
  limits,
  isDisabled,
  onPick,
  onPoint,
}: CalendarProps) {
  const last = addMonths(month, months - 1);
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
        canGo,
        go: (step) => onMonthChange(addMonths(month, step)),
        stop,
        hold: (day, cell) => setHeld({ view, day, cell }),
      }}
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
        fixedWeeks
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
    </Months.Provider>
  );
}

type MonthsValue = {
  canGo: (step: -1 | 1) => boolean;
  go: (step: -1 | 1) => void;
  /** Tab 停在哪一格，没有时听日历库的 */
  stop: string | null;
  hold: (day: string, cell: string) => void;
};
const Months = createContext<MonthsValue>({
  canGo: () => false,
  go: () => {},
  stop: null,
  hold: () => {},
});

function MonthCaption({ calendarMonth }: MonthCaptionProps) {
  const { canGo, go } = useContext(Months);
  return (
    <PanelHead
      title={monthTitle(monthOf(dayOf(calendarMonth.date)))}
      unit="个月"
      canGo={canGo}
      onGo={go}
    />
  );
}

/** 日期格 DayCell。一段中间的格子整格有底色，连成一条 */
function Day({ day: { outside }, modifiers, className: _, ...rest }: DayProps) {
  const start = Boolean(modifiers["range_start"]);
  const end = Boolean(modifiers["range_end"]);
  const band = !outside && start !== end ? true : !outside && Boolean(modifiers["range_middle"]);
  return (
    <td
      {...rest}
      className={cx(
        "h-8 w-9 p-0",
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
  const { stop, hold } = useContext(Months);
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
      ref={button}
      tabIndex={stop === null ? tabIndex : cell === stop ? 0 : -1}
      onFocus={(event) => {
        hold(day, cell);
        onFocus?.(event);
      }}
      className={cx(
        "mx-auto flex size-8 cursor-default items-center justify-center rounded-ui-md font-ui-number text-ui-md",
        focusOuter,
        solid
          ? cx(
              "bg-ui-brand-solid font-ui-semibold text-ui-brand-on-solid",
              // 高对比度下品牌色没了，换成系统的选中色，不然和今天那一格分不出来
              "forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:outline-[color:CanvasText] forced-colors:forced-color-adjust-none",
            )
          : cx(
              layer,
              !off && "hover:after:bg-ui-bg-hover",
              now &&
                "font-ui-semibold inset-ring inset-ring-ui-border-selected forced-colors:border",
              // 高对比度下一段的底色没了，用上下两条边连起来
              middle && "forced-colors:w-full forced-colors:rounded-none forced-colors:border-y",
              off
                ? "text-ui-text-disabled"
                : outside
                  ? "text-ui-text-tertiary"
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
  months: "flex",
  month: "flex flex-col gap-1 p-3",
  // 行间 4。表格的间距在头尾也有，用负的外边距收回去
  month_grid: "-my-1 border-separate border-spacing-x-0 border-spacing-y-1",
  weekday: "h-6 w-9 p-0 text-ui-xs font-ui-regular text-ui-text-tertiary",
};
