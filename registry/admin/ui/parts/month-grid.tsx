"use client";

import { type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { PanelHead } from "@/components/ui/parts/calendar";
import { addMonths, type DateLimits, monthOf, today, within } from "@/components/ui/date";
import { cx, focusOuter, layer } from "@/components/ui/lib";

const STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -3,
  ArrowDown: 3,
  PageUp: -12,
  PageDown: 12,
};

export type MonthGridProps = {
  value: string | null;
  onPick: (month: string) => void;
  limits: DateLimits;
  isDisabled: (month: string) => boolean;
};

/** 选月份的一格格，用在日期面板里。方向键移动，PageUp、PageDown 翻年，不能选的跳过去 */
export function MonthGrid({ value, onPick, limits, isDisabled }: MonthGridProps) {
  const now = monthOf(today());
  const [shown, setShown] = useState({ of: value, year: yearOf(value ?? closest(now, limits)) });
  if (shown.of !== value) setShown({ of: value, year: yearOf(value ?? closest(now, limits)) });
  const { year } = shown;
  const turn = (next: number) => setShown({ of: value, year: next });

  const months = Array.from({ length: 12 }, (_, index) => addMonths(`${pad(year)}-01`, index));
  const [last, setLast] = useState<string | null>(null);
  /** Tab 停在哪一格 */
  const tabStop =
    [last, value, now].find((month) => month && months.includes(month) && !isDisabled(month)) ??
    months.find((month) => !isDisabled(month));

  const grid = useRef<HTMLDivElement>(null);
  const goTo = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (goTo.current === null) return;
    grid.current?.querySelector<HTMLElement>(`[data-month="${goTo.current}"]`)?.focus();
    goTo.current = null;
  });
  const onKeyDown = (event: KeyboardEvent, from: string) => {
    const step = STEPS[event.key];
    const edge = event.key === "Home" ? months[0] : event.key === "End" ? months[11] : undefined;
    if (step === undefined && edge === undefined) return;
    event.preventDefault();
    let next = edge ?? addMonths(from, step ?? 0);
    const on = step ?? (event.key === "Home" ? 1 : -1);
    for (let tries = 0; isDisabled(next); tries++) {
      if (tries > 24) return;
      next = addMonths(next, on);
    }
    goTo.current = next;
    setLast(next);
    turn(yearOf(next));
  };

  return (
    <div className="flex w-69 flex-col gap-1 p-3">
      <PanelHead
        title={`${year} 年`}
        unit="年"
        canGo={(step) => overlapsYear(year + step, limits)}
        onGo={(step) => turn(year + step)}
      />
      <div ref={grid} role="grid" aria-label={`${year} 年`} className="flex flex-col gap-1">
        {[0, 3, 6, 9].map((start) => (
          <div key={start} role="row" className="flex gap-1">
            {months.slice(start, start + 3).map((month, index) => {
              const on = month === value;
              const off = isDisabled(month);
              const current = month === now;
              return (
                <div key={month} role="gridcell" aria-selected={on} className="flex-1">
                  <button
                    type="button"
                    data-month={month}
                    disabled={off}
                    aria-current={current ? "date" : undefined}
                    tabIndex={month === tabStop ? 0 : -1}
                    onFocus={() => setLast(month)}
                    onKeyDown={(event) => onKeyDown(event, month)}
                    onClick={() => onPick(month)}
                    className={cx(
                      "flex h-10 w-full cursor-default items-center justify-center rounded-ui-md text-ui-md",
                      focusOuter,
                      on
                        ? cx(
                            "bg-ui-brand-solid font-semibold text-ui-brand-on-solid",
                            "forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:outline-[color:CanvasText] forced-colors:forced-color-adjust-none",
                          )
                        : cx(
                            layer,
                            !off && "hover:after:bg-ui-bg-hover",
                            current &&
                              "font-semibold inset-ring inset-ring-ui-border-selected forced-colors:border",
                            off
                              ? "text-ui-text-disabled"
                              : current
                                ? "text-ui-brand-text"
                                : "text-ui-text-primary",
                          ),
                    )}
                  >
                    {start + index + 1} 月
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

const pad = (year: number) => String(year).padStart(4, "0");
const yearOf = (month: string) => Number(month.slice(0, 4));

/** 这一年里有没有能选的 */
const overlapsYear = (year: number, { min, max }: DateLimits) =>
  (min === undefined || year >= yearOf(min)) && (max === undefined || year <= yearOf(max));

/** 现在不在能选的范围里时，打开到离现在最近、能选的那个月 */
export function closest(month: string, { min, max }: DateLimits): string {
  const limits = { ...(min && { min: monthOf(min) }), ...(max && { max: monthOf(max) }) };
  if (within(month, limits)) return month;
  return limits.min && month < limits.min ? limits.min : (limits.max ?? month);
}
