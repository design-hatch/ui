import { useLayoutEffect, useRef } from "react";
import { CalendarEvent } from "@/components/ui/calendar-event";
import { cx } from "@/components/ui/lib";
import { type OpenEvent, ScheduleEvent } from "./schedule-event";
import { lookOf, type ScheduleCalendar, type ScheduleItem } from "./schedule-item";
import {
  barsOf,
  type Block,
  blocksOf,
  dayName,
  HOUR,
  minutesOf,
  openAt,
  pixelsAt,
  slotAt,
  type Span,
  timeText,
  weekdayName,
} from "./schedule-time.ts";
import { useScheduleDrag } from "./use-schedule-drag";

/** 上面写星期和日期的一行 */
const HEAD = 56;
/** 全天的一条，和条之间的空隙 */
const LANE = 24;
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const COLUMNS = "grid grid-cols-[66px_minmax(0,1fr)]";

/** 上下各让出 2，相邻的两块不会贴在一起。再短的也有一行字高 */
const boxOf = ({ from, to, column, columns }: Omit<Block<unknown>, "item">) => ({
  top: pixelsAt(from) + 2,
  height: Math.max(pixelsAt(to - from) - 4, 18),
  left: `calc(${(column / columns) * 100}% + 4px)`,
  width: `calc(${100 / columns}% - 8px)`,
});

/** 周视图和日视图：几天并排，从 0 点到 24 点，打开时能看到现在。日期和全天的一直停在上面 */
export function TimeGrid({
  days,
  now,
  items,
  calendars,
  drawing,
  canDraw,
  onOpen,
  onDraw,
  onChange,
}: {
  days: readonly string[];
  /** 现在，写成 2026-12-23 14:30 */
  now: string;
  items: readonly ScheduleItem[];
  calendars: readonly ScheduleCalendar[];
  /** 正在新建的那一段，对话框开着时留在格子里 */
  drawing: Span | undefined;
  /** 点空着的地方是不是新建。正开着气泡时，那一下只是关掉它 */
  canDraw: () => boolean;
  onOpen: OpenEvent;
  /** 在空着的地方点了一下，或者拖出了一段 */
  onDraw: (span: Span) => void;
  /** 拖着改了时间 */
  onChange: (item: ScheduleItem, span: Span) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const { draft, at, draw, move, stretch, onClickCapture } = useScheduleDrag({
    scroller,
    grid,
    days,
    onDraw,
    onChange,
  });

  const today = now.slice(0, 10);
  const bars = barsOf(items, days);
  const lanes = Math.max(0, ...bars.map(({ lane }) => lane + 1));
  const top = HEAD + 1 + (lanes > 0 ? lanes * LANE + 7 : 0);

  // 只在打开时滚一次，之后停在人滚到的地方
  const opened = useRef({ now, top });
  useLayoutEffect(() => {
    const { now, top } = opened.current;
    const height = (scroller.current?.clientHeight ?? 0) - top;
    scroller.current?.scrollTo(0, pixelsAt(openAt(minutesOf(now), height)));
  }, []);

  const ghost = draft?.span ?? drawing;
  return (
    <div
      ref={scroller}
      // 焦点走到被上面那一行挡住的日程时，让出它的高
      style={{ scrollPaddingTop: top + 8 }}
      className={cx(
        // 多出“全天”一行时，不让浏览器自己补滚动的位置，看着的时间才不会变
        "relative min-h-0 flex-1 overflow-auto [overflow-anchor:none]",
        draft && (draft.kind === "stretch" ? "cursor-ns-resize" : "cursor-grabbing"),
      )}
    >
      <div className={cx(days.length > 1 && "min-w-180")}>
        <div className={cx(COLUMNS, "sticky top-0 z-20 bg-ui-bg-surface")}>
          <span />
          <div className="grid auto-cols-fr grid-flow-col">
            {days.map((day) => (
              <h2
                key={day}
                id={`day-${day}`}
                className={cx(
                  "flex h-14 flex-col items-center justify-center text-ui-xs font-normal",
                  day === today ? "text-ui-brand-text" : "text-ui-text-secondary",
                )}
              >
                <span aria-hidden>{weekdayName(day)}</span>
                <span
                  aria-hidden
                  className={cx(
                    "font-ui-number text-ui-lg font-semibold",
                    day !== today && "text-ui-text-primary",
                  )}
                >
                  {Number(day.slice(8))}
                </span>
                <span className="sr-only">
                  {dayName(day)} {weekdayName(day)}
                  {day === today && "，今天"}
                </span>
              </h2>
            ))}
          </div>
          {lanes > 0 && (
            <>
              <span className="border-t border-ui-border-subtle pt-1.5 pr-2 text-right text-ui-xs text-ui-text-secondary">
                全天
              </span>
              <ul
                aria-label="全天的日程"
                className="grid auto-cols-fr gap-y-0.5 border-t border-ui-border-subtle py-[3px]"
                style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
              >
                {bars.map(({ item, first, length, lane }) => (
                  <li
                    key={item.id}
                    style={{ gridColumn: `${first + 1} / span ${length}`, gridRow: lane + 1 }}
                    className="px-1"
                  >
                    <ScheduleEvent item={item} calendars={calendars} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="col-span-2 h-px bg-ui-border-default" />
        </div>
        <div className={cx(COLUMNS, "relative")}>
          <div aria-hidden className="relative">
            {HOURS.map((hour) => (
              // 压在整点线上。滚到顶上的那一个停住，看得出从几点开始
              <div
                key={hour}
                style={{ top: hour * HOUR - 9, height: HOUR }}
                className="absolute inset-x-0"
              >
                <span
                  style={{ top: top + 5 }}
                  className="sticky block pl-6 font-ui-number text-ui-xs text-ui-text-secondary"
                >
                  {`${String(hour).padStart(2, "0")}:00`}
                </span>
              </div>
            ))}
          </div>
          <div
            ref={grid}
            style={{ height: 24 * HOUR }}
            className="relative grid auto-cols-fr grid-flow-col"
          >
            {HOURS.slice(1).map((hour) => (
              <span
                key={hour}
                aria-hidden
                style={{ top: hour * HOUR }}
                className="pointer-events-none absolute inset-x-0 h-px bg-ui-bg-sunken"
              />
            ))}
            {days.map((day) => {
              const blocks = blocksOf(items, day);
              /** 正拖着的那一块画在这一天的哪里 */
              const [shown] = ghost ? blocksOf([ghost], day) : [];
              const own = draft?.item && blocks.find(({ item }) => item.id === draft.item?.id);
              return (
                <section
                  key={day}
                  aria-labelledby={`day-${day}`}
                  onPointerDown={(event) => canDraw() && draw(event)}
                  onClickCapture={onClickCapture}
                  onClick={(event) => {
                    if (canDraw())
                      onDraw(slotAt(day, at({ x: event.clientX, y: event.clientY }).minutes));
                  }}
                  className="relative before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-ui-bg-sunken pointer-coarse:select-none"
                >
                  <ul>
                    {blocks.map((block) => {
                      const { item } = block;
                      const held = draft?.item?.id === item.id;
                      return (
                        <li
                          key={item.id}
                          style={boxOf(block)}
                          onPointerDown={(event) => {
                            // 按在日程上，不算在空着的地方拖
                            event.stopPropagation();
                            move(event, block);
                          }}
                          onClick={(event) => event.stopPropagation()}
                          className={cx(
                            "absolute pointer-coarse:[-webkit-touch-callout:none]",
                            // 原来的位置留个淡的
                            held && "opacity-40",
                          )}
                        >
                          <ScheduleEvent
                            type="block"
                            item={item}
                            time={timeText(item)}
                            calendars={calendars}
                            onOpen={onOpen}
                          />
                          {/* 拖这条边改长短。用键盘的在详情里改 */}
                          <span
                            onPointerDown={(event) => stretch(event, item, day)}
                            className="absolute inset-x-0 -bottom-0.5 z-1 h-2 cursor-ns-resize"
                          />
                        </li>
                      );
                    })}
                  </ul>
                  {shown && ghost && (
                    <div
                      aria-hidden
                      style={boxOf(
                        draft?.kind === "stretch" && own
                          ? { ...shown, column: own.column, columns: own.columns }
                          : shown,
                      )}
                      className="pointer-events-none absolute z-1 rounded-ui-md shadow-ui-lg"
                    >
                      <CalendarEvent
                        type="block"
                        {...(draft?.item ? lookOf(draft.item, calendars) : { title: "新日程" })}
                        time={timeText(ghost)}
                      />
                    </div>
                  )}
                  {day === today && (
                    <span
                      aria-hidden
                      style={{ top: pixelsAt(minutesOf(now)) - 1 }}
                      className="pointer-events-none absolute inset-x-0 z-2 h-0.5 bg-ui-error-solid before:absolute before:-top-[3px] before:-left-1 before:size-2 before:rounded-ui-full before:bg-ui-error-solid"
                    />
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
