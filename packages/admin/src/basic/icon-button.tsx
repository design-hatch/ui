"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import {
  cx,
  focusInner,
  focusOuter,
  type IconComponent,
  layer,
  layerHover,
  mergeClasses,
} from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";
import { BadgeSlot } from "../parts/badge-slot.ts";
import { useDisabled } from "../parts/disabled.ts";
import { Tooltip, type TooltipProps } from "../feedback/tooltip.tsx";

export type IconButtonVariant = "ghost" | "outline" | "subtle" | "primary" | "danger";

const LOOKS: Record<IconButtonVariant, { box: string; selected: string }> = {
  ghost: {
    box: cx("text-ui-text-secondary", layer, layerHover),
    selected: cx("bg-ui-brand-muted text-ui-brand-text", layer, layerHover),
  },
  outline: {
    box: cx(
      "bg-ui-bg-surface text-ui-text-secondary inset-ring inset-ring-ui-border-default",
      layer,
      layerHover,
    ),
    selected: cx(
      "bg-ui-brand-muted text-ui-brand-text inset-ring inset-ring-ui-border-selected",
      layer,
      layerHover,
    ),
  },
  subtle: {
    box: cx("bg-ui-brand-muted text-ui-brand-text", layer, layerHover),
    selected: cx("bg-ui-brand-muted text-ui-brand-text", layer, layerHover),
  },
  primary: {
    box: "bg-ui-brand-solid text-ui-brand-on-solid transition-colors duration-ui-fast hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed",
    selected: "bg-ui-brand-solid-pressed text-ui-brand-on-solid",
  },
  danger: {
    box: cx("text-ui-error-text", layer, layerHover),
    selected: cx("bg-ui-error-muted text-ui-error-text", layer, layerHover),
  },
};

// 数字压住图标顶上 3，一位数的圆心对着图标的右边
const SIZES = {
  md: {
    box: "size-(--height-ui-control-sm)",
    icon: 16,
    badge: "right-[calc(50%-17px)] bottom-[calc(50%+5px)]",
  },
  sm: {
    box: "size-(--height-ui-control-xs)",
    icon: 16,
    // 放不下数字，只有圆点
    badge: "bottom-[calc(50%+2px)] left-[calc(50%+3px)]",
  },
  lg: {
    box: "size-(--height-ui-control-md)",
    icon: 20,
    badge: "right-[calc(50%-19px)] bottom-[calc(50%+7px)]",
  },
} as const;

// 高对比度下底色和影子都没了：有底色、有影子的画一圈细边，选中的画粗的
const edge =
  "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1";
const edgePicked =
  "forced-colors:not-focus-visible:outline-2 forced-colors:not-focus-visible:-outline-offset-2";

type Common = {
  icon: IconComponent;
  /** 名称：读屏念它，悬停时也用文字提示写出来 */
  label: string;
  /** 写在文字提示里的快捷键 */
  shortcut?: string;
  /** 文字提示出现在哪一边；旁边已经写着名称时传 false */
  tooltip?: TooltipProps["placement"] | false;
  variant?: IconButtonVariant;
  size?: keyof typeof SIZES;
  /** 能切换的按钮传 true 或 false，例如“只看我的”；不能切换的不传 */
  selected?: boolean;
  /** 图标右上角的角标，放 Badge，表示有新内容。没有要画的就不传，读屏靠它知道有没有 */
  badge?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export type IconButtonProps = Common &
  (
    | (Omit<
        ComponentProps<typeof BaseButton>,
        keyof Common | "style" | "children" | "aria-label"
      > & { href?: undefined; external?: undefined })
    /** 点了是换页的传 href，例如返回 */
    | Omit<NavLinkProps, keyof Common | "style" | "children" | "aria-label">
  );

/** 一定是按钮、不跳转的那种，给包着它的组件写参数用 */
export type PlainIconButtonProps = Extract<IconButtonProps, { href?: undefined }>;

/** 图标按钮 IconButton：只在图标含义明确时用。表格行内用 sm，工具栏用 md */
export function IconButton({
  icon: Icon,
  label,
  shortcut,
  tooltip = "top",
  variant = "ghost",
  size = "md",
  selected,
  badge,
  disabled: own,
  className,
  ...rest
}: IconButtonProps) {
  const disabled = useDisabled(own);
  const look = LOOKS[variant];
  const plain = variant === "ghost" || variant === "danger";
  const shared = {
    "aria-label": badge ? `${label}，有新内容` : label,
    className: mergeClasses(
      "relative inline-flex shrink-0 items-center justify-center rounded-ui-md",
      SIZES[size].box,
      variant === "primary" ? focusOuter : focusInner,
      selected ? edgePicked : !plain && edge,
      disabled
        ? cx("text-ui-text-disabled", !plain && "bg-ui-bg-disabled")
        : selected
          ? look.selected
          : look.box,
      className,
    ),
  };
  const content = (
    <>
      <Icon size={SIZES[size].icon} />
      {badge && (
        <span
          className={cx(
            // 数字右边不动，往左长，不碰到旁边的按钮
            "absolute flex w-max *:not-data-dot:rounded-ui-full *:not-data-dot:ring-2 *:not-data-dot:ring-(--ui-ground)",
            SIZES[size].badge,
            "has-data-dot:right-auto has-data-dot:bottom-[calc(50%+2px)] has-data-dot:left-[calc(50%+3px)]",
            "has-data-dot:rounded-ui-full has-data-dot:ring-1 has-data-dot:ring-(--ui-ground)",
          )}
        >
          {size === "sm" ? <BadgeSlot value="small">{badge}</BadgeSlot> : badge}
        </span>
      )}
    </>
  );
  return (
    <Tooltip
      label={label}
      shortcut={shortcut}
      placement={tooltip || undefined}
      disabled={tooltip === false}
    >
      {rest.href === undefined ? (
        <BaseButton {...rest} {...shared} disabled={disabled} aria-pressed={selected}>
          {content}
        </BaseButton>
      ) : disabled ? (
        <span {...shared} role="link" aria-disabled>
          {content}
        </span>
      ) : (
        <NavLink {...rest} {...shared}>
          {content}
        </NavLink>
      )}
    </Tooltip>
  );
}
