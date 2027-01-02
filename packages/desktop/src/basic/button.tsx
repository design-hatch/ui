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
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";
import { Spinner, type SpinnerProps } from "../feedback/spinner.tsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "sm" | "lg";

type Look = {
  /** 平时的样子，加载中也是它 */
  rest: string;
  /** 能点的时候才加：悬停和按下 */
  live: string;
  spinner: SpinnerProps["tone"];
};

const softLive = cx(layer, layerHover);

const LOOKS: Record<ButtonVariant, Look> = {
  primary: {
    rest: "bg-ui-brand-solid text-ui-brand-on-solid",
    live: "transition-colors duration-ui-fast hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed",
    spinner: "inverse",
  },
  secondary: {
    rest: "bg-(--ui-soft-bg) text-(color:--ui-soft-text) shadow-(--ui-soft-shadow)",
    live: softLive,
    spinner: "soft",
  },
  ghost: { rest: "text-ui-brand-text", live: softLive, spinner: "brand" },
  danger: { rest: "bg-ui-error-muted text-ui-error-text", live: softLive, spinner: "error" },
};

const SIZES: Record<ButtonSize, string> = {
  md: "min-h-ui-control-sm gap-2 rounded-ui-md px-4 text-ui-sm",
  sm: "min-h-ui-control-xs gap-1 rounded-ui-md px-2 text-ui-xs",
  lg: "min-h-ui-control-md gap-2 rounded-ui-lg px-5 text-ui-md",
};

type Shape = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 只用来排布，例如 flex-1、w-full */
  className?: string;
};

const shapeClass = (variant: ButtonVariant, size: ButtonSize) =>
  cx(
    "inline-flex shrink-0 cursor-default items-center justify-center font-ui-semibold whitespace-nowrap select-none",
    // 高对比度下没有底色，靠边框看出是按钮
    "forced-colors:border",
    SIZES[size],
    focusOuter,
    lockedText,
    variant !== "ghost" && lockedFill,
  );

type Common = Shape & {
  icon?: IconComponent;
  /** 文字后面，例如向下的箭头 */
  trailing?: ReactNode;
  /** 进行中：图标换成转圈，不能再点，焦点还留在按钮上 */
  loading?: boolean;
  disabled?: boolean;
  children?: ReactNode;
};

export type ButtonProps = Common &
  (
    | (Omit<ComponentProps<typeof BaseButton>, keyof Common | "style" | "focusableWhenDisabled"> & {
        href?: undefined;
        external?: undefined;
      })
    /** 点了是去别处的传 href，读屏念链接。打开外部网站的另外传 external */
    | Omit<NavLinkProps, keyof Common | "style">
  );

/** 只能点、不跳转的按钮 */
export type PlainButtonProps = Extract<ButtonProps, { href?: undefined }>;

/**
 * 按钮 Button。一个窗口只放一个 primary。常规用 md；窗口底色上的工具栏、登录这类大留白页面用 lg；
 * 表格行内用 sm。secondary 在白卡片里是浅蓝的，直接放在窗口底色上、图片上时自己换成白底
 */
export function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  trailing,
  loading = false,
  disabled = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const look = LOOKS[variant];
  const classes = mergeClasses(
    shapeClass(variant, size),
    disabled
      ? cx("text-ui-text-disabled", variant !== "ghost" && "bg-ui-bg-disabled")
      : cx(look.rest, !loading && look.live),
    className,
  );
  const content = (
    <>
      {loading && !disabled ? (
        <Spinner size={16} tone={look.spinner} />
      ) : (
        Icon && <Icon size={16} className="shrink-0" />
      )}
      {children}
      {trailing && <span className="inline-flex shrink-0">{trailing}</span>}
    </>
  );
  if (rest.href === undefined)
    return (
      <BaseButton
        {...rest}
        disabled={disabled || loading}
        focusableWhenDisabled={loading}
        aria-busy={loading || undefined}
        className={classes}
      >
        {content}
      </BaseButton>
    );
  if (disabled || loading)
    return (
      <span role="link" aria-disabled aria-busy={loading || undefined} className={classes}>
        {content}
      </span>
    );
  return (
    <NavLink {...rest} className={classes}>
      {content}
    </NavLink>
  );
}
