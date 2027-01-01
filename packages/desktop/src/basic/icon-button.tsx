"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import {
  cx,
  focusOuter,
  type IconComponent,
  layer,
  layerHover,
  lockedFill,
  lockedText,
  mergeClasses,
} from "../common/lib.ts";
import { usePlatform } from "../common/platform.tsx";
import { ariaShortcut, type Shortcut } from "../common/shortcut.ts";
import { Tooltip, type TooltipProps } from "../feedback/tooltip.tsx";

export type IconButtonVariant = "ghost" | "subtle" | "elevated" | "primary";

const soft = cx(layer, layerHover);
const solid =
  "bg-ui-brand-solid text-ui-brand-on-solid transition-colors duration-ui-fast hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed";
const picked = cx("bg-ui-brand-muted text-ui-brand-text", soft);

const LOOKS: Record<IconButtonVariant, { box: string; selected: string }> = {
  ghost: { box: cx("text-ui-text-secondary", soft), selected: picked },
  subtle: { box: picked, selected: solid },
  elevated: {
    box: cx("bg-ui-bg-raised text-ui-text-primary shadow-ui-sm", soft),
    selected: picked,
  },
  primary: { box: solid, selected: solid },
};

// 高对比度下底色和影子都没了：有底色、有影子的画一圈细边，选中的画粗的
const edge =
  "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1";
const edgePicked =
  "forced-colors:not-focus-visible:outline-2 forced-colors:not-focus-visible:-outline-offset-2";

const SIZES = {
  md: {
    box: "h-ui-control-sm w-(--height-ui-control-sm) rounded-ui-md",
    icon: 16,
    badge: "top-1.5 right-1.5",
  },
  sm: {
    box: "h-ui-control-xs w-(--height-ui-control-xs) rounded-ui-md",
    icon: 16,
    badge: "top-0.5 right-0.5",
  },
  lg: {
    box: "h-ui-control-md w-(--height-ui-control-md) rounded-ui-lg",
    icon: 20,
    badge: "top-2 right-2",
  },
} as const;

export type IconButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "style" | "children" | "aria-label"
> & {
  icon: IconComponent;
  /** 名称：读屏念它，悬停时也用文字提示写出来 */
  label: string;
  /** 写在文字提示里的快捷键。只负责写出来，按键用 useShortcut 接 */
  shortcut?: Shortcut;
  /** 文字提示出现在哪一边；旁边已经写着名称时传 false */
  tooltip?: TooltipProps["placement"] | false;
  variant?: IconButtonVariant;
  size?: keyof typeof SIZES;
  /** 能切换的按钮传 true 或 false，例如“显示检查器”；不能切换的不传 */
  selected?: boolean;
  /** 右上角的角标，表示有新内容，一般放 Badge。没有新内容时不传，传了读屏就会念“，有新内容” */
  badge?: ReactNode;
  className?: string;
};

/** 图标按钮 IconButton：只用于一看就懂的操作。表格行内用 sm，白底的 elevated 只放在窗口底色上 */
export function IconButton({
  icon: Icon,
  label,
  shortcut,
  tooltip = "bottom",
  variant = "ghost",
  size = "md",
  selected,
  badge,
  disabled,
  className,
  ...rest
}: IconButtonProps) {
  const look = LOOKS[variant];
  const { box, icon, badge: badgePlace } = SIZES[size];
  return (
    <Tooltip
      label={label}
      shortcut={shortcut}
      placement={tooltip || undefined}
      disabled={tooltip === false}
    >
      <BaseButton
        aria-keyshortcuts={ariaShortcut(shortcut, usePlatform())}
        {...rest}
        disabled={disabled}
        aria-label={badge ? `${label}，有新内容` : label}
        aria-pressed={selected}
        className={mergeClasses(
          "relative inline-flex shrink-0 cursor-default items-center justify-center select-none",
          box,
          focusOuter,
          lockedText,
          variant !== "ghost" && lockedFill,
          selected ? edgePicked : variant !== "ghost" && edge,
          disabled
            ? cx(
                "text-ui-text-disabled forced-colors:text-[GrayText]",
                variant !== "ghost" && "bg-ui-bg-disabled",
              )
            : selected
              ? look.selected
              : look.box,
          // 标题栏上的，窗口失去焦点时变浅，照样能点
          "in-data-title-bar:in-data-window-inactive:text-ui-text-disabled",
          className,
        )}
      >
        <Icon size={icon} />
        {badge && (
          // 和圆点一样大的一块，数字的在它中间，往两边伸出去
          <span
            aria-hidden
            className={cx("absolute flex size-2 items-center justify-center", badgePlace)}
          >
            {badge}
          </span>
        )}
      </BaseButton>
    </Tooltip>
  );
}
