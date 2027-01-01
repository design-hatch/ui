"use client";

import { ListboxPreview as Listbox } from "@base-ui/react/listbox";
import { useLayoutEffect, useRef } from "react";
import { nowTime } from "../common/date.ts";
import { cx, focusInner, layer } from "../common/lib.ts";
import { closestTime, floorTime, hourOf, HOURS, minuteOf, minutesOf } from "./time-steps.ts";

export type TimeColumnsProps = {
  value: string | null;
  onPick: (time: string) => void;
  /** 分钟隔几分一个 */
  step: number;
  isDisabled: (time: string) => boolean;
};

/** 时、分两列，用在日历里，高度由外面定。方向键移动时马上选中，左右之间用 Tab */
export function TimeColumns({ value, onPick, step, isDisabled }: TimeColumnsProps) {
  const now = floorTime(step, nowTime());
  const minute = value ? minuteOf(value) : undefined;
  const minutes = minutesOf(step, minute);
  const pickHour = (hour: string) => {
    const time = closestTime(`${hour}:${minute ?? "00"}`, step, isDisabled, [hour]);
    if (time) onPick(time);
  };
  const pickMinute = (next: string) => {
    const hour = hourOf(value ?? now);
    const free = HOURS.map((item) => `${item}:${next}`).filter((time) => !isDisabled(time));
    const time = free.find((item) => hourOf(item) === hour) ?? free[0];
    if (time) onPick(time);
  };
  return (
    <div className="flex min-h-0 w-28 flex-1 gap-1">
      <Column
        label="时"
        items={HOURS}
        value={value ? hourOf(value) : null}
        near={hourOf(now)}
        onPick={pickHour}
        isDisabled={(hour) => minutes.every((item) => isDisabled(`${hour}:${item}`))}
      />
      <Column
        label="分"
        items={minutes}
        value={minute ?? null}
        near={minuteOf(now)}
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
  /** 还没选时，打开先看到哪一个 */
  near: string;
  onPick: (item: string) => void;
  isDisabled: (item: string) => boolean;
};

function Column({ label, items, value, near, onPick, isDisabled }: ColumnProps) {
  const list = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  // 打开时把选中的放到中间附近，以后只在看不见时才滚
  useLayoutEffect(() => {
    const box = list.current;
    const item = box?.querySelector<HTMLElement>("[data-start]");
    if (!box || !item || box.clientHeight === 0) return;
    const top = item.offsetTop;
    const seen =
      top >= box.scrollTop && top + item.offsetHeight <= box.scrollTop + box.clientHeight;
    if (!placed.current || !seen) {
      // 上面露出整数行，第一行不会被切掉一半
      const above = Math.floor((box.clientHeight / item.offsetHeight - 1) / 2);
      box.scrollTop = top - above * item.offsetHeight;
    }
    placed.current = true;
  }, [value]);
  return (
    <div className="relative min-w-0 flex-1">
      <Listbox.Root
        activateOnFocus
        value={value}
        onValueChange={(next) => next !== null && onPick(next)}
      >
        <Listbox.List
          ref={list}
          aria-label={label}
          className={cx(
            // 只露整数行，下面不会冒出半行字
            "absolute inset-x-0 top-0 flex h-[round(down,100%,var(--height-ui-control-sm))] flex-col overflow-y-auto overscroll-contain rounded-ui-md outline-none",
            // 列只有 54 宽，滚动条一直占着的系统上，数字会被挤偏
            "[scrollbar-width:none]",
          )}
        >
          {items.map((item) => {
            const off = isDisabled(item);
            const on = item === value;
            return (
              <Listbox.Item
                key={item}
                value={item}
                disabled={off}
                data-start={item === (value ?? near) || undefined}
                className={cx(
                  layer,
                  focusInner,
                  "flex min-h-ui-control-sm shrink-0 cursor-default items-center justify-center rounded-ui-md font-ui-number text-ui-sm select-none",
                  // 高对比度下看不出底色，给选中的描边
                  on &&
                    "bg-ui-brand-muted forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
                  off
                    ? "text-ui-text-disabled opacity-60"
                    : on
                      ? "font-ui-semibold text-ui-brand-text"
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
