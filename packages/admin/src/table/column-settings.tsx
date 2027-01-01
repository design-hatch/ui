"use client";

import { Popover } from "@base-ui/react/popover";
import { GripVertical, Pin } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../basic/button.tsx";
import { Checkbox } from "../form/checkbox.tsx";
import { floatingBox, floatingLayer, groupLine, groupTitle } from "../parts/floating.ts";
import { cx, focusInner } from "../common/lib.ts";
import { Tooltip } from "../feedback/tooltip.tsx";

export type ColumnSetting = {
  key: string;
  title: string;
  visible: boolean;
  /** 固定在左侧 */
  pinned?: boolean;
  /** 不能隐藏、不能移动，例如名称 */
  locked?: boolean;
};

export type ColumnSettingsProps = {
  /** 点它展开，一般是工具栏里的“列设置” */
  trigger: ReactElement;
  /** 全部的列，顺序就是表格里的顺序 */
  value: readonly ColumnSetting[];
  /** 改了马上生效。固定的总是排在前面 */
  onValueChange: (value: ColumnSetting[]) => void;
  /** 传了才有“恢复默认” */
  onReset?: () => void;
  align?: "start" | "center" | "end";
  title?: string;
  resetLabel?: string;
};

/** 列设置面板 ColumnSettings：勾选显示哪些列，拖动调整顺序，图钉固定到左侧。键盘停在拖动的把手上按 ↑ ↓ 移动 */
export function ColumnSettings({
  trigger,
  value,
  onValueChange,
  onReset,
  align = "end",
  title = "列设置",
  resetLabel = "恢复默认",
}: ColumnSettingsProps) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Popover.Root>
      <Popover.Trigger render={trigger} />
      <Popover.Portal>
        <Popover.Positioner
          align={align}
          sideOffset={4}
          collisionPadding={8}
          className={floatingLayer}
        >
          <Popover.Popup
            ref={popup}
            // 停在第一个能改的列上，不停在“恢复默认”上
            initialFocus={() =>
              popup.current?.querySelector<HTMLElement>("[role=checkbox]:not([data-disabled])") ??
              true
            }
            className={cx(
              floatingBox,
              "flex max-h-(--available-height) w-65 flex-col gap-0.5 overflow-y-auto p-1",
            )}
          >
            <div className="flex items-center justify-between px-2 pt-2 pb-1">
              <Popover.Title className="text-ui-md font-ui-semibold text-ui-text-primary">
                {title}
              </Popover.Title>
              {onReset && (
                <Button variant="ghost" size="sm" onClick={onReset}>
                  {resetLabel}
                </Button>
              )}
            </div>
            <Columns value={value} onValueChange={onValueChange} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** 正在拖的一行。from、to 是在自己那一组里的位置 */
type Drag = { key: string; from: number; to: number; offset: number; step: number };

function Columns({ value, onValueChange }: Pick<ColumnSettingsProps, "value" | "onValueChange">) {
  const pinned = value.filter((column) => column.pinned);
  const rest = value.filter((column) => !column.pinned);
  const shown = value.filter((column) => column.visible).length;

  const list = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag>();
  const start = useRef<{ y: number; scroll: number; min: number; max: number }>(undefined);
  /** 念给读屏听：移到了第几个 */
  const [moved, setMoved] = useState("");

  const change = (group: ColumnSetting[], next: ColumnSetting[]) =>
    onValueChange(group === pinned ? [...next, ...rest] : [...pinned, ...next]);
  const move = (group: ColumnSetting[], from: number, to: number) => {
    const column = group[from];
    if (!column || from === to) return;
    const others = group.filter((item) => item !== column);
    change(group, [...others.slice(0, to), column, ...others.slice(to)]);
    setMoved(`${column.title}，移到第 ${to + 1} 个，共 ${group.length} 个`);
  };
  /** 不能移动的列挡在中间时，越不过去 */
  const range = (group: ColumnSetting[], from: number) => {
    let min = from;
    let max = from;
    while (min > 0 && !group[min - 1]?.locked) min--;
    while (max < group.length - 1 && !group[max + 1]?.locked) max++;
    return { min, max };
  };

  const track = (event: PointerEvent, current: Drag): Drag => {
    const { y = 0, scroll = 0, min = 0, max = 0 } = start.current ?? {};
    const { from, step } = current;
    const scrolled = (scrollerOf(list.current)?.scrollTop ?? 0) - scroll;
    const offset = Math.min(
      Math.max(event.clientY - y + scrolled, (min - from) * step),
      (max - from) * step,
    );
    return { ...current, offset, to: from + Math.round(offset / step) };
  };
  useLayoutEffect(() => {
    // 列很多、面板要滚动时，拖到边上跟着滚
    if (drag) list.current?.querySelector("[data-dragging]")?.scrollIntoView({ block: "nearest" });
  }, [drag]);

  const row = (column: ColumnSetting, index: number, group: ColumnSetting[]) => {
    const { key, title, visible, locked = false } = column;
    const own = drag?.key === key;
    let y = 0;
    if (own) y = drag.offset;
    // 被拖的那一行越过去以后，让出位置
    else if (drag && group.some((item) => item.key === drag.key)) {
      if (index > drag.from && index <= drag.to) y = -drag.step;
      if (index < drag.from && index >= drag.to) y = drag.step;
    }
    return (
      <div
        key={key}
        data-dragging={own || undefined}
        style={y ? { translate: `0 ${y}px` } : undefined}
        className={cx(
          "group/column relative flex h-8 shrink-0 items-center gap-2 rounded-ui-md px-2",
          own
            ? "z-1 bg-ui-bg-raised ground-ui-raised shadow-ui-lg forced-colors:outline"
            : drag
              ? "motion-safe:transition-[translate] motion-safe:duration-ui-fast motion-safe:ease-ui-standard"
              : "hover:bg-ui-bg-hover",
        )}
      >
        {locked ? (
          <GripVertical size={16} className="shrink-0 text-ui-text-disabled" />
        ) : (
          <button
            type="button"
            aria-label={`移动“${title}”，按上下方向键`}
            onPointerDown={(event) => {
              const box = event.currentTarget.parentElement;
              const near = range(group, index);
              const other =
                near.max > index ? box?.nextElementSibling : box?.previousElementSibling;
              if (event.button !== 0 || near.min === near.max || !box || !other) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              // Safari 点按钮不会给焦点，要按 Esc 放弃得先有
              event.currentTarget.focus();
              start.current = {
                y: event.clientY,
                scroll: scrollerOf(list.current)?.scrollTop ?? 0,
                ...near,
              };
              const step = Math.abs(
                other.getBoundingClientRect().top - box.getBoundingClientRect().top,
              );
              setDrag({ key, from: index, to: index, offset: 0, step });
            }}
            onPointerMove={(event) => own && drag && setDrag(track(event, drag))}
            onPointerUp={(event) => {
              if (!own || !drag) return;
              setDrag(undefined);
              move(group, drag.from, track(event, drag).to);
            }}
            onPointerCancel={() => setDrag(undefined)}
            onKeyDown={(event: KeyboardEvent) => {
              if (event.key === "Escape" && own) {
                // 只放弃这次拖动，不关面板
                event.stopPropagation();
                setDrag(undefined);
              }
              const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
              if (by === 0 || drag) return;
              event.preventDefault();
              const { min, max } = range(group, index);
              move(group, index, Math.min(Math.max(index + by, min), max));
            }}
            className={cx(
              // 图标只有 16，点按的范围往外扩
              "relative -m-1 shrink-0 cursor-grab touch-none rounded-ui-sm p-1 text-ui-text-tertiary after:absolute after:-inset-1 active:cursor-grabbing",
              focusInner,
            )}
          >
            <GripVertical size={16} />
          </button>
        )}
        <Checkbox
          checked={visible}
          // 至少留一列
          disabled={locked || (visible && shown === 1)}
          onCheckedChange={(next) =>
            change(
              group,
              group.map((item) => (item === column ? { ...item, visible: next } : item)),
            )
          }
          className="min-w-0 flex-1"
        >
          <span className="block truncate">{title}</span>
        </Checkbox>
        {locked
          ? column.pinned && <Pin size={14} className="shrink-0 text-ui-brand-text" />
          : pin(column)}
      </div>
    );
  };

  const pin = (column: ColumnSetting) => {
    const { key, title, pinned: on = false } = column;
    return (
      <Tooltip label={on ? "取消固定" : "固定在左侧"}>
        <button
          type="button"
          aria-label={`把“${title}”固定在左侧`}
          aria-pressed={on}
          onClick={() => {
            const others = value.filter((item) => item.key !== key);
            const own = { ...column, pinned: !on };
            // 固定的接在最后一个固定的后面，取消的回到能滚动的最前面，都挨着分割线
            onValueChange([
              ...others.filter((item) => item.pinned),
              own,
              ...others.filter((item) => !item.pinned),
            ]);
            setMoved(on ? `${title}，不再固定` : `${title}，固定在左侧`);
          }}
          className={cx(
            "relative -m-1 shrink-0 rounded-ui-sm p-1 after:absolute after:-inset-1",
            focusInner,
            on
              ? "text-ui-brand-text"
              : "text-ui-text-tertiary opacity-0 group-hover/column:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
          )}
        >
          <Pin size={14} />
        </button>
      </Tooltip>
    );
  };

  const heading = (key: string, text: string) => (
    <p key={key} className={groupTitle}>
      {text}
    </p>
  );
  const both = pinned.length > 0 && rest.length > 0;
  return (
    <div ref={list} className={cx("relative flex flex-col gap-0.5", drag && "select-none")}>
      {/* 写在同一个数组里：换组时还是原来那一行，焦点不会丢 */}
      {[
        pinned.length > 0 && heading("#pinned", "固定在左侧"),
        ...pinned.map(row),
        both && <div key="#line" className={groupLine} />,
        both && heading("#rest", "可以滚动"),
        ...rest.map(row),
      ]}
      <span role="status" className="sr-only">
        {moved}
      </span>
    </div>
  );
}

const scrollerOf = (list: HTMLElement | null) => list?.parentElement;
