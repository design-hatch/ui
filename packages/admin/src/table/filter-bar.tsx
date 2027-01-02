"use client";

import { Popover } from "@base-ui/react/popover";
import { Plus, X } from "lucide-react";
import { type ReactNode, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { DropdownMenu, MenuItem } from "../navigation/dropdown-menu.tsx";
import { floatingBox, floatingLayer } from "../parts/floating.ts";
import {
  cx,
  focusInner,
  type IconComponent,
  layer,
  layerHover,
  mergeClasses,
} from "../common/lib.ts";

type FilterChipProps = {
  /** 字段的名称，例如“状态” */
  field: string;
  /** 选了什么，多个值用顿号隔开。还没选时传空的，写成“请选择” */
  value: string | readonly string[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onRemove: () => void;
  /** 点开后用来改条件的内容。不传就只能去掉，不能改 */
  children?: ReactNode;
};

const chipText = "flex h-full min-w-0 items-center rounded-ui-md pr-1 pl-2 text-ui-sm";

/** 筛选条件 FilterChip：一个已经生效的条件，写成“字段：值”。点文字能改，点叉单独去掉 */
function FilterChip({ field, value, open, onOpenChange, onRemove, children }: FilterChipProps) {
  const text = typeof value === "string" ? value : value.join("、");
  const content = (
    <>
      <span className="shrink-0">{field}：</span>
      <span className="max-w-60 truncate font-ui-medium" title={text || undefined}>
        {text || "请选择"}
      </span>
    </>
  );
  return (
    <div
      className={cx(
        "flex h-7 max-w-full shrink-0 items-center rounded-ui-md bg-ui-brand-muted text-ui-brand-text has-data-popup-open:inset-ring has-data-popup-open:inset-ring-ui-border-selected",
        "forced-colors:outline forced-colors:-outline-offset-1 forced-colors:has-data-popup-open:outline-2 forced-colors:has-data-popup-open:-outline-offset-2",
        layer,
        "hover:after:bg-ui-bg-hover has-data-popup-open:after:bg-transparent",
      )}
    >
      {children === undefined ? (
        <span className={chipText}>{content}</span>
      ) : (
        <Popover.Root open={open} onOpenChange={onOpenChange}>
          <Popover.Trigger data-chip="" className={cx(chipText, focusInner)}>
            {content}
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner
              align="start"
              sideOffset={4}
              collisionPadding={8}
              className={floatingLayer}
            >
              <Popover.Popup
                aria-label={`${field}的条件`}
                className={cx(
                  floatingBox,
                  "flex max-h-(--available-height) max-w-100 min-w-50 flex-col overflow-y-auto p-2",
                )}
              >
                {children}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
      <button
        type="button"
        data-remove=""
        aria-label={`去掉“${field}”这个条件`}
        onClick={onRemove}
        className={cx(
          "relative mr-1.5 shrink-0 rounded-ui-xs after:absolute after:-inset-x-1 after:-inset-y-1.5",
          focusInner,
        )}
      >
        <X size={14} />
      </button>
    </div>
  );
}

export type FilterCondition = {
  key: string;
  field: string;
  value: string | readonly string[];
  /** 点开后用来改条件的内容 */
  editor?: ReactNode;
};

export type FilterBarProps = {
  conditions: readonly FilterCondition[];
  onRemove: (key: string) => void;
  /** 传了就有“清空” */
  onClear?: () => void;
  /** 还能添加哪些字段。传了就有“添加条件”；都用上了就传空数组，按钮变成禁用 */
  fields?: readonly { key: string; label: string; icon?: IconComponent }[];
  /** 选了一个字段：页面在 conditions 里加上它，再把 editing 换成它，就会接着选值 */
  onAdd?: (key: string) => void;
  /** 正在改哪个条件，没有时是 null。不传就由组件自己管 */
  editing?: string | null;
  onEditingChange?: (key: string | null) => void;
  /** 条件都去掉以后，这一条会跟着收起时用：焦点放到哪里，例如表格 */
  focusWhenEmpty?: RefObject<HTMLElement | null>;
  addLabel?: string;
  clearLabel?: string;
  className?: string;
};

/**
 * 筛选条件栏 FilterBar：已经生效的条件列在工具栏下面。
 * 放进 TableToolbar 时写 className="w-full"，自己占一行
 */
export function FilterBar({
  conditions,
  onRemove,
  onClear,
  fields,
  onAdd,
  editing,
  onEditingChange,
  focusWhenEmpty,
  addLabel = "添加条件",
  clearLabel = "清空",
  className,
}: FilterBarProps) {
  const [own, setOwn] = useState<string | null>(null);
  const now = editing === undefined ? own : editing;
  const change = (key: string | null) => {
    setOwn(key);
    onEditingChange?.(key);
  };

  const bar = useRef<HTMLDivElement>(null);
  /** 去掉了第几个。叉会跟着消失，焦点落到补上来的一个；一个不剩时落到“添加条件” */
  const removed = useRef<number>(undefined);
  useLayoutEffect(() => {
    if (removed.current === undefined) return;
    const buttons = bar.current?.querySelectorAll<HTMLElement>("[data-remove]") ?? [];
    const next =
      buttons[Math.min(removed.current, buttons.length - 1)] ??
      bar.current?.querySelector<HTMLElement>("[data-add]:enabled") ??
      focusWhenEmpty?.current;
    removed.current = undefined;
    if (document.activeElement === document.body) next?.focus();
  }, [conditions, focusWhenEmpty]);

  return (
    <div
      ref={bar}
      role="group"
      aria-label="筛选条件"
      className={mergeClasses("flex flex-wrap items-center gap-2", className)}
    >
      {conditions.map(({ key, field, value, editor }, index) => (
        <FilterChip
          key={key}
          field={field}
          value={value}
          open={now === key}
          onOpenChange={(open) => change(open ? key : null)}
          onRemove={() => {
            removed.current = index;
            if (now === key) change(null);
            onRemove(key);
          }}
        >
          {editor}
        </FilterChip>
      ))}
      {fields && (
        <DropdownMenu
          trigger={
            <button
              type="button"
              data-add=""
              disabled={fields.length === 0}
              className={cx(
                "flex h-7 shrink-0 items-center gap-1 rounded-ui-md border border-dashed border-ui-border-default px-2 text-ui-sm text-ui-text-secondary disabled:text-ui-text-disabled",
                layer,
                fields.length > 0 && layerHover,
                focusInner,
              )}
            >
              <Plus size={14} />
              {addLabel}
            </button>
          }
        >
          {fields.map(({ key, label, icon }) => (
            <MenuItem key={key} icon={icon} onSelect={() => onAdd?.(key)}>
              {label}
            </MenuItem>
          ))}
        </DropdownMenu>
      )}
      {onClear && conditions.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            removed.current = 0;
            onClear();
          }}
        >
          {clearLabel}
        </Button>
      )}
    </div>
  );
}
