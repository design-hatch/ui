"use client";

import { Toggle } from "@base-ui/react/toggle";
import { Check } from "lucide-react";
import { type ComponentProps, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import {
  cx,
  focusRing,
  layer,
  layerHover,
  lockedFill,
  lockedText,
  mergeClasses,
} from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";
import { useKeepInView } from "../parts/use-keep-in-view.ts";

type Face = {
  /** 这一类的名称 */
  children: ReactNode;
  /** 写在名称后面，字小一号，例如这一类有几篇。数字很大时自己加千分位 */
  badge?: ReactNode;
  /** 改这一个：高度、留白、圆角 */
  className?: string;
};

type ToggleProps = Face &
  Omit<
    ComponentProps<typeof Toggle>,
    keyof Face | "style" | "value" | "pressed" | "defaultPressed" | "onPressedChange"
  > & {
    href?: undefined;
    /** 选中没有，由外面决定时传。单选时，点已经选中的也会调 onSelectedChange(false)，不理它就行 */
    selected?: boolean;
    defaultSelected?: boolean;
    onSelectedChange?: (selected: boolean) => void;
  };

type LinkProps = Face &
  Omit<NavLinkProps, keyof Face | "style"> & {
    /** 现在看的就是这一类 */
    selected?: boolean;
  };

/** 传 href 就是链接，筛选结果写进网址、能分享时用它。不传就是按钮，点了切换选中 */
export type ChipProps = ToggleProps | LinkProps;

/** 筛选标签 Chip：按分类筛选文章和案例，单选、多选都可以。只标注分类、不能点的用标签 Tag。几个一组放进 ChipGroup */
export function Chip(props: ChipProps) {
  return props.href === undefined ? <ToggleChip {...props} /> : <LinkChip {...props} />;
}

function ToggleChip({
  selected,
  defaultSelected = false,
  onSelectedChange,
  disabled = false,
  badge,
  className,
  children,
  ...rest
}: ToggleProps) {
  const [inner, setInner] = useState(defaultSelected);
  const current = selected ?? inner;
  return (
    <Toggle
      {...rest}
      pressed={current}
      onPressedChange={(next) => {
        setInner(next);
        onSelectedChange?.(next);
      }}
      disabled={disabled}
      data-selected={current || undefined}
      className={chipClass(current, disabled, className)}
    >
      <ChipFace selected={current} badge={badge}>
        {children}
      </ChipFace>
    </Toggle>
  );
}

function LinkChip({ selected = false, badge, className, children, ...rest }: LinkProps) {
  return (
    <NavLink
      {...rest}
      aria-current={selected ? "page" : undefined}
      data-selected={selected || undefined}
      className={chipClass(selected, false, className)}
    >
      <ChipFace selected={selected} badge={badge}>
        {children}
      </ChipFace>
    </NavLink>
  );
}

const chipClass = (selected: boolean, disabled: boolean, className: string | undefined) =>
  mergeClasses(
    // 触屏上高度不到 44，点按的范围往外扩
    "relative inline-flex min-h-ui-control-md w-fit max-w-full items-center gap-1.5 rounded-ui-full px-4 py-2 text-ui-md font-ui-medium transition-colors duration-ui-fast pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-0.5 forced-colors:border",
    disabled
      ? "bg-ui-bg-disabled text-ui-text-disabled"
      : selected
        ? "bg-ui-brand-solid text-ui-brand-on-solid hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed forced-colors:not-focus-visible:outline-2 forced-colors:not-focus-visible:-outline-offset-2"
        : cx("bg-ui-bg-raised text-ui-text-primary shadow-ui-sm", layer, layerHover),
    lockedText,
    lockedFill,
    focusRing,
    className,
  );

/** 选中的带对勾，不只靠颜色 */
const ChipFace = ({
  selected,
  badge,
  children,
}: Pick<Face, "badge" | "children"> & { selected: boolean }) => (
  <>
    {selected && <Check aria-hidden size={16} className="shrink-0" />}
    <span className="min-w-0 wrap-anywhere">{children}</span>
    {badge !== undefined && badge !== null && (
      <span className="font-ui-number text-ui-sm font-ui-regular">{badge}</span>
    )}
  </>
);

export type ChipGroupProps = {
  /** 读屏念的名称，说明筛的是什么，例如“按分类筛选” */
  label: string;
  /** 居中排，放在居中的标题下面时用 */
  centered?: boolean;
  /** 几个 Chip */
  children: ReactNode;
  /** 例如 mt-8 */
  className?: string;
};

/**
 * 一组筛选标签。放不下时，平板和桌面换行，手机上横向滑动，露出的一个一直伸到屏幕边，
 * 所以外面左右至少要留 16，例如放在 pageWidth 里
 */
export function ChipGroup({ label, centered = false, children, className }: ChipGroupProps) {
  const row = useRef<HTMLDivElement>(null);
  const seen = useRef<readonly number[]>([]);
  /** 最近选中的是第几个，从 1 开始 */
  const [latest, setLatest] = useState(0);
  useLayoutEffect(() => {
    const picked = [...(row.current?.children ?? [])].flatMap((chip, index) =>
      chip.matches("[data-selected]") || chip.querySelector("[data-selected]") ? index + 1 : [],
    );
    const added = picked.find((place) => !seen.current.includes(place));
    seen.current = picked;
    if (added !== undefined) setLatest(added);
  });
  useKeepInView(row, `:scope > :nth-child(${latest})`, latest);
  return (
    <div role="group" aria-label={label} className={mergeClasses("min-w-0", className)}>
      <div
        ref={row}
        className={cx(
          "relative flex gap-2 *:shrink-0 ui-tablet:flex-wrap",
          // 上下多留一点，放得下影子和焦点描边
          "max-ui-tablet:-mx-4 max-ui-tablet:-mt-2 max-ui-tablet:-mb-3.5 max-ui-tablet:overflow-x-auto max-ui-tablet:overscroll-x-contain max-ui-tablet:px-4 max-ui-tablet:pt-2 max-ui-tablet:pb-3.5 max-ui-tablet:[scrollbar-width:none] motion-safe:scroll-smooth",
          centered && "justify-center-safe",
        )}
      >
        {children}
      </div>
    </div>
  );
}
