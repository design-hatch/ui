"use client";

import { ListboxPreview as Listbox } from "@base-ui/react/listbox";
import { Check, ChevronRight } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { listRow } from "@/components/ui/parts/floating";
import { cx } from "@/components/ui/lib";
import { PanelNoMatch } from "@/components/ui/parts/panel-notice";
import { PickerField, type PickerFieldBase } from "@/components/ui/parts/picker-field";

export type CascaderOption = {
  /** 同一级里不能重复 */
  value: string;
  label: string;
  disabled?: boolean;
  /** 有下级的只能展开，选到最末一级才算选好 */
  children?: readonly CascaderOption[];
};

export type CascaderPanelProps = {
  options: readonly CascaderOption[];
  /** 从第一级到最末一级，例如 ["zhejiang", "hangzhou"]。没有选时是 null */
  value: readonly string[] | null;
  /** 选到最末一级时触发，再点一次已经选中的也会 */
  onValueChange: (value: string[]) => void;
  /** 读屏念的名称 */
  "aria-label"?: string;
  /** 只用来排布 */
  className?: string;
};

const pathKey = (path: readonly string[] | null) => JSON.stringify(path ?? []);

/** 沿着值一级级找到选项，找不到就停 */
function follow(options: readonly CascaderOption[], path: readonly string[]) {
  const found: CascaderOption[] = [];
  let level: readonly CascaderOption[] | undefined = options;
  for (const value of path) {
    const option: CascaderOption | undefined = level?.find((item) => item.value === value);
    if (!option) break;
    found.push(option);
    level = option.children;
  }
  return found;
}

/**
 * 级联面板 CascaderPanel：层级固定、最多 4 级时用，例如省市区。每一级一列，点了就在右边打开下一级。
 * 键盘：↑↓ 在这一列里移动，→ 打开并进到下一列，← 回到上一列，回车选中。
 * 要输入框的用 CascaderField
 */
export function CascaderPanel({
  options,
  value,
  onValueChange,
  "aria-label": label = "选项",
  className,
}: CascaderPanelProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState({ of: pathKey(value), path: value ?? [] });
  // 外面改了值，就打开到新的那一项
  if (opened.of !== pathKey(value)) setOpened({ of: pathKey(value), path: value ?? [] });
  const chosen = follow(options, opened.path);
  /** 选好的那一项在不在这一列里。看过别的再回来，它还是选中的 */
  const isPicked = (level: number, option: CascaderOption) =>
    !option.children?.length &&
    pathKey([...opened.path.slice(0, level), option.value]) === pathKey(value);

  const columns = [{ key: "", label, options }];
  chosen.forEach((option, level) => {
    if (!option.children?.length) return;
    const key = pathKey(opened.path.slice(0, level + 1));
    columns.push({ key, label: option.label, options: option.children });
  });

  /** 画好以后，焦点要移到第几列 */
  const goTo = useRef<number | null>(null);
  const focusColumn = (level: number) => {
    const column = panel.current?.children[level];
    const row =
      column?.querySelector<HTMLElement>("[data-chosen]") ??
      column?.querySelector<HTMLElement>("[role=option]:not([data-disabled])");
    row?.focus();
  };
  useLayoutEffect(() => {
    if (goTo.current !== null) focusColumn(goTo.current);
    goTo.current = null;
  });
  // 窄的地方放不下几列时，新打开的一列滚到看得见
  const count = columns.length;
  const last = columns.at(-1)?.key;
  useLayoutEffect(() => {
    const element = panel.current;
    if (!element || count < 2) return;
    const toEnd = () => {
      element.scrollLeft = element.scrollWidth;
    };
    toEnd();
    // 浮层刚打开时还没定好宽度，变窄以后再滚一次
    const observer = new ResizeObserver(toEnd);
    observer.observe(element);
    return () => observer.disconnect();
  }, [count, last]);

  const pick = (level: number, option: CascaderOption, enter: boolean) => {
    if (option.disabled) return;
    const path = [...opened.path.slice(0, level), option.value];
    if (!option.children?.length) return onValueChange(path);
    if (enter) goTo.current = level + 1;
    setOpened({ of: opened.of, path });
  };

  const goRight = (event: KeyboardEvent, level: number, option: CascaderOption) => {
    if (event.key !== "ArrowRight" || !option.children?.length) return;
    event.preventDefault();
    pick(level, option, true);
  };
  const goLeft = (event: KeyboardEvent, level: number) => {
    if (event.key !== "ArrowLeft" || level === 0) return;
    event.preventDefault();
    focusColumn(level - 1);
  };

  if (options.length === 0) return <PanelNoMatch />;
  return (
    <div
      ref={panel}
      role="group"
      aria-label={label}
      className={cx(
        "relative flex h-46 max-w-full divide-x divide-ui-border-default overflow-x-auto",
        className,
      )}
    >
      {columns.map((column, level) => (
        <Column
          key={column.key}
          chosen={
            (column.options.find((option) => isPicked(level, option)) ?? chosen[level])?.value ??
            null
          }
        >
          <Listbox.List
            aria-label={column.label}
            // 写在整列上：停在禁用的一行时，那一行自己收不到按键
            onKeyDown={(event) => goLeft(event, level)}
            className="relative flex h-full flex-col gap-0.5 overflow-y-auto p-1 outline-none"
          >
            {column.options.map((option) => {
              const { value: own, label: name, disabled, children } = option;
              const on = chosen[level] === option || isPicked(level, option);
              return (
                <Listbox.Item
                  key={own}
                  value={own}
                  label={name}
                  disabled={disabled}
                  data-chosen={on || undefined}
                  onClick={(event) => pick(level, option, event.detail === 0)}
                  onKeyDown={(event) => goRight(event, level, option)}
                  className={cx(
                    listRow,
                    on &&
                      "bg-ui-brand-muted font-medium text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
                    !on && !disabled && "text-ui-text-primary",
                  )}
                >
                  <span title={name} className="min-w-0 flex-1 truncate">
                    {name}
                  </span>
                  {children?.length ? (
                    <ChevronRight
                      size={16}
                      className={cx("shrink-0", !on && !disabled && "text-ui-text-secondary")}
                    />
                  ) : (
                    on && <Check size={16} className="shrink-0" />
                  )}
                </Listbox.Item>
              );
            })}
          </Listbox.List>
        </Column>
      ))}
    </div>
  );
}

/** 一级一列。打开时把已选的那一行滚到中间 */
function Column({ chosen, children }: { chosen: string | null; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = box.current?.querySelector<HTMLElement>("[data-chosen]");
    const list = row?.parentElement;
    if (list) list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
  }, []);
  return (
    <div ref={box} className="h-full w-40 shrink-0">
      <Listbox.Root value={chosen}>{children}</Listbox.Root>
    </div>
  );
}

export type CascaderFieldProps = PickerFieldBase & {
  options: readonly CascaderOption[];
  /** 从第一级到最末一级。没有选时是 null */
  value: readonly string[] | null;
  /** 能清除时，清除后是 null */
  onValueChange: (value: string[] | null) => void;
};

/** 级联选择 CascaderField：框里写成“浙江 / 杭州”，点开是级联面板，选到最末一级就收起 */
export function CascaderField({
  options,
  value,
  onValueChange,
  clearable = false,
  ...field
}: CascaderFieldProps) {
  const found = value ? follow(options, value) : [];
  const text = found.map(({ label }) => label).join(" / ");
  return (
    <PickerField
      {...field}
      picked={text || null}
      values={value?.length ? [value.join("/")] : []}
      onClear={clearable && value ? () => onValueChange(null) : undefined}
      // 停在已经选中的最末一级上
      focusOn={["[role=group] > :last-child [data-chosen]", "[role=option]:not([data-disabled])"]}
    >
      {(close) => (
        <CascaderPanel
          options={options}
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            close();
          }}
          aria-label={field["aria-label"]}
        />
      )}
    </PickerField>
  );
}
