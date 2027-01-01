"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { Badge } from "../display/badge.tsx";
import {
  cx,
  focusInner,
  focusOuter,
  type IconComponent,
  layer,
  layerHover,
  mergeClasses,
} from "../common/lib.ts";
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

const SIZES = {
  md: { box: "size-(--height-ui-control-sm)", icon: 16 },
  sm: { box: "size-(--height-ui-control-xs)", icon: 16 },
  lg: { box: "size-(--height-ui-control-md)", icon: 20 },
} as const;

// 高对比度下底色和影子都没了：有底色、有影子的画一圈细边，选中的画粗的
const edge =
  "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1";
const edgePicked =
  "forced-colors:not-focus-visible:outline-2 forced-colors:not-focus-visible:-outline-offset-2";

export type IconButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "style" | "children" | "aria-label"
> & {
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
  /** 右上角的圆点，表示有新内容 */
  dot?: boolean;
  className?: string;
};

/** 图标按钮 IconButton：只在图标含义明确时用。表格行内用 sm，工具栏用 md */
export function IconButton({
  icon: Icon,
  label,
  shortcut,
  tooltip = "top",
  variant = "ghost",
  size = "md",
  selected,
  dot = false,
  disabled,
  className,
  ...rest
}: IconButtonProps) {
  const look = LOOKS[variant];
  return (
    <Tooltip
      label={label}
      shortcut={shortcut}
      placement={tooltip || undefined}
      disabled={tooltip === false}
    >
      <BaseButton
        {...rest}
        disabled={disabled}
        aria-label={dot ? `${label}，有新内容` : label}
        aria-pressed={selected}
        className={mergeClasses(
          "relative inline-flex shrink-0 items-center justify-center rounded-ui-md",
          SIZES[size].box,
          variant === "primary" ? focusOuter : focusInner,
          selected ? edgePicked : variant !== "ghost" && variant !== "danger" && edge,
          disabled
            ? cx(
                "text-ui-text-disabled",
                variant !== "ghost" && variant !== "danger" && "bg-ui-bg-disabled",
              )
            : selected
              ? look.selected
              : look.box,
          className,
        )}
      >
        <Icon size={SIZES[size].icon} />
        {dot && (
          <span className="absolute top-1.5 left-[19px] flex rounded-ui-full ring-1 ring-(--ui-ground)">
            <Badge type="dot" />
          </span>
        )}
      </BaseButton>
    </Tooltip>
  );
}
