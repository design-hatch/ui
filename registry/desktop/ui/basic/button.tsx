"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import {
  cx,
  focusOuter,
  type IconComponent,
  layer,
  layerHover,
  lockedFill,
  lockedText,
} from "@/components/ui/lib";
import { Spinner, type SpinnerProps } from "@/components/ui/spinner";

export type ButtonVariant = "primary" | "secondary" | "elevated" | "ghost" | "danger";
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
    rest: "bg-ui-brand-muted text-ui-brand-text",
    live: softLive,
    spinner: "brand",
  },
  elevated: {
    rest: "bg-ui-bg-raised text-ui-text-primary shadow-ui-sm",
    live: softLive,
    spinner: "neutral",
  },
  ghost: { rest: "text-ui-brand-text", live: softLive, spinner: "brand" },
  danger: { rest: "bg-ui-error-muted text-ui-error-text", live: softLive, spinner: "error" },
};

const SIZES: Record<ButtonSize, string> = {
  md: "min-h-8 gap-2 rounded-ui-md px-4 text-ui-sm",
  sm: "min-h-6 gap-1 rounded-ui-md px-2 text-ui-xs",
  lg: "min-h-10 gap-2 rounded-ui-lg px-5 text-ui-md",
};

type Shape = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 只用来排布，例如 flex-1、w-full */
  className?: string;
};

const shapeClass = (variant: ButtonVariant, size: ButtonSize) =>
  cx(
    "inline-flex shrink-0 cursor-default items-center justify-center font-semibold whitespace-nowrap select-none",
    // 高对比度下没有底色，靠边框看出是按钮
    "forced-colors:border",
    SIZES[size],
    focusOuter,
    lockedText,
    variant !== "ghost" && lockedFill,
  );

/** 长得像按钮的链接用它的类名，例如 <NavLink className={buttonClass()} href="/new">新建</NavLink> */
export function buttonClass({ variant = "primary", size = "md", className }: Shape = {}) {
  const look = LOOKS[variant];
  return cx(shapeClass(variant, size), look.rest, look.live, className);
}

export type ButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "style" | "focusableWhenDisabled"
> &
  Shape & {
    icon?: IconComponent;
    trailingIcon?: IconComponent;
    /** 进行中：图标换成转圈，不能再点，焦点还留在按钮上 */
    loading?: boolean;
  };

/**
 * 按钮 Button。一个窗口只放一个 primary。常规用 md；窗口底色上的工具栏、登录这类大留白页面用 lg；
 * 表格行内用 sm。白底的 elevated 只放在窗口底色上，白卡片里用 secondary
 */
export function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  trailingIcon: TrailingIcon,
  loading = false,
  disabled = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const look = LOOKS[variant];
  return (
    <BaseButton
      {...rest}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      className={
        disabled
          ? cx(
              shapeClass(variant, size),
              "text-ui-text-disabled",
              variant !== "ghost" && "bg-ui-bg-disabled",
              className,
            )
          : loading
            ? cx(shapeClass(variant, size), look.rest, className)
            : buttonClass({ variant, size, className })
      }
    >
      {loading && !disabled ? (
        <Spinner size={16} tone={look.spinner} />
      ) : (
        Icon && <Icon size={16} className="shrink-0" />
      )}
      {children}
      {TrailingIcon && <TrailingIcon size={16} className="shrink-0" />}
    </BaseButton>
  );
}
