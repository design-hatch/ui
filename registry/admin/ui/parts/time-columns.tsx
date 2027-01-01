"use client";

import { ListboxPreview as Listbox } from "@base-ui/react/listbox";
import { useLayoutEffect, useRef } from "react";
import { nowTime } from "@/components/ui/date";
import { cx, focusInner, layer } from "@/components/ui/lib";

const pad = (value: number) => String(value).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, hour) => pad(hour));
const hourOf = (time: string) => time.slice(0, 2);
const minuteOf = (time: string) => time.slice(3, 5);
const inMinutes = (time: string) => Number(hourOf(time)) * 60 + Number(minuteOf(time));

/** 能选的分钟。现在的值不在这些里面时补进去，免得看不出选的是几分 */
function minutesOf(step: number, current: string | undefined) {
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, index) => pad(index * step));
  return current && !minutes.includes(current) ? [...minutes, current].sort() : minutes;
}

/** 在能选的时间里，找离想要的最近的。一个都不能选时是 null */
export function closestTime(
  wanted: string,
  step: number,
  isDisabled: (time: string) => boolean,
  hours: readonly string[] = HOURS,
): string | null {
  const far = (time: string) => Math.abs(inMinutes(time) - inMinutes(wanted));
  return hours
    .flatMap((hour) => minutesOf(step, minuteOf(wanted)).map((minute) => `${hour}:${minute}`))
    .filter((time) => !isDisabled(time))
    .reduce<string | null>((best, time) => (best && far(best) <= far(time) ? best : time), null);
}

/** 现在的时间，往前取到分钟的间隔上 */
export function nowByStep(step: number): string {
  const now = nowTime();
  return `${hourOf(now)}:${pad(Math.floor(Number(minuteOf(now)) / step) * step)}`;
}

export type TimeColumnsProps = {
  value: string | null;
  onPick: (time: string) => void;
  /** 分钟隔几分一个 */
  step: number;
  isDisabled: (time: string) => boolean;
  /** 两列之间画一条线 */
  divided?: boolean;
};

/** 时、分两列，用在日期面板里。方向键移动时马上选中，左右之间用 Tab */
export function TimeColumns({
  value,
  onPick,
  step,
  isDisabled,
  divided = false,
}: TimeColumnsProps) {
  const minute = value ? minuteOf(value) : undefined;
  const minutes = minutesOf(step, minute);
  const pickHour = (hour: string) => {
    const time = closestTime(`${hour}:${minute ?? "00"}`, step, isDisabled, [hour]);
    if (time) onPick(time);
  };
  const pickMinute = (next: string) => {
    const hour = hourOf(value ?? nowTime());
    const free = HOURS.map((item) => `${item}:${next}`).filter((time) => !isDisabled(time));
    onPick(free.find((time) => hourOf(time) === hour) ?? free[0] ?? `${hour}:${next}`);
  };
  return (
    <div className="flex min-w-0">
      <Column
        label="时"
        items={HOURS}
        value={value ? hourOf(value) : null}
        onPick={pickHour}
        isDisabled={(hour) => minutes.every((item) => isDisabled(`${hour}:${item}`))}
      />
      {divided && (
        <span className="w-px shrink-0 bg-ui-border-default forced-colors:bg-[CanvasText]" />
      )}
      <Column
        label="分"
        items={minutes}
        value={minute ?? null}
        onPick={pickMinute}
        isDisabled={(item) =>
          value
            ? isDisabled(`${hourOf(value)}:${item}`)
            : HOURS.every((hour) => isDisabled(`${hour}:${item}`))
        }
      />
    </div>
  );
}

type ColumnProps = {
  label: string;
  items: readonly string[];
  value: string | null;
  onPick: (item: string) => void;
  isDisabled: (item: string) => boolean;
};

/** 高度由外面定，放不下的在列里滚动 */
function Column({ label, items, value, onPick, isDisabled }: ColumnProps) {
  const list = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  // 打开时把选中的放到中间，以后只在看不见时才滚
  useLayoutEffect(() => {
    const box = list.current;
    const item = box?.querySelector<HTMLElement>("[data-chosen]");
    if (!box || !item) return;
    const top = item.offsetTop;
    const seen =
      top >= box.scrollTop && top + item.offsetHeight <= box.scrollTop + box.clientHeight;
    if (!placed.current || !seen) box.scrollTop = top - (box.clientHeight - item.offsetHeight) / 2;
    placed.current = true;
  }, [value]);
  // 手机上日历旁边放不下时，两列跟着变窄
  return (
    <div className="relative w-14 min-w-10">
      <Listbox.Root
        activateOnFocus
        value={value}
        onValueChange={(next) => next !== null && onPick(next)}
      >
        <Listbox.List
          ref={list}
          aria-label={label}
          className="absolute inset-0 flex flex-col gap-0.5 overflow-y-auto p-1 outline-none"
        >
          {items.map((item) => {
            const off = isDisabled(item);
            const on = item === value;
            return (
              <Listbox.Item
                key={item}
                value={item}
                disabled={off}
                data-chosen={on || undefined}
                className={cx(
                  layer,
                  focusInner,
                  "flex h-7 shrink-0 cursor-default items-center justify-center rounded-ui-md font-ui-number text-ui-md select-none",
                  on &&
                    "bg-ui-brand-muted forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
                  off
                    ? "text-ui-text-disabled"
                    : on
                      ? "font-semibold text-ui-brand-text"
                      : "text-ui-text-primary hover:after:bg-ui-bg-hover",
                )}
              >
                {item}
              </Listbox.Item>
            );
          })}
        </Listbox.List>
      </Listbox.Root>
    </div>
  );
}
