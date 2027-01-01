"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import {
  cx,
  focusOuter,
  type IconComponent,
  layer,
  layerHover,
  mergeClasses,
} from "../common/lib.ts";
import { Spinner, type SpinnerProps } from "../feedback/spinner.tsx";

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "md" | "sm" | "lg";

type Look = {
  /** 平时的样子，加载中也是它 */
  rest: string;
  /** 能点的时候才加：悬停、按下、键盘焦点 */
  live: string;
  spinner: SpinnerProps["tone"];
};

/** 实色底的焦点描边和底色之间隔 2，不然分不出来 */
const solidFocus =
  "transition-colors duration-ui-fast focus-visible:inset-ring-2 focus-visible:inset-ring-ui-bg-surface";
const softLive = cx(layer, layerHover);

const LOOKS: Record<ButtonVariant, Look> = {
  "primary": {
    rest: "bg-ui-brand-solid text-ui-brand-on-solid",
    live: cx("hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed", solidFocus),
    spinner: "inverse",
  },
  "secondary": {
    rest: "bg-ui-brand-muted text-ui-brand-text",
    live: softLive,
    spinner: "brand",
  },
  "outline": {
    rest: "bg-ui-bg-surface text-ui-text-primary inset-ring inset-ring-ui-border-default",
    live: cx(softLive, "focus-visible:-outline-offset-2"),
    spinner: "neutral",
  },
  "ghost": { rest: "text-ui-brand-text", live: softLive, spinner: "brand" },
  "danger": { rest: "bg-ui-error-muted text-ui-error-text", live: softLive, spinner: "neutral" },
  "danger-solid": {
    rest: "bg-ui-error-solid text-ui-error-on-solid",
    live: cx("hover:bg-ui-error-solid-hover active:bg-ui-error-solid-pressed", solidFocus),
    spinner: "inverse",
  },
};

const SIZES = {
  md: { box: "min-h-ui-control-sm text-ui-md", padding: "px-3", icon: 16 },
  sm: { box: "min-h-ui-control-xs text-ui-xs", padding: "px-2", icon: 14 },
  lg: { box: "min-h-ui-control-md text-ui-md", padding: "px-4", icon: 16 },
} as const;

type Shape = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 去掉左右留白，和一列的文字对齐。只用在表格的操作列 */
  flush?: boolean;
  /** 只用来排布，例如 flex-1、w-full */
  className?: string;
};

const shapeClass = (size: ButtonSize, flush?: boolean) =>
  cx(
    "inline-flex shrink-0 items-center justify-center gap-1.5 font-ui-medium whitespace-nowrap",
    SIZES[size].box,
    // 没有留白时，悬停的底色往两边多出 6，不贴着字
    flush ? "rounded-ui-sm after:-inset-x-1.5" : cx("rounded-ui-md", SIZES[size].padding),
    // 高对比度下没有底色，描一圈边才看得出是按钮。没有留白的描在外面，不贴着字
    flush
      ? "forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:outline-offset-2"
      : "forced-colors:border",
    focusOuter,
  );

/** 长得像按钮的链接用它的类名，例如 <Link className={buttonClass()} to="/new">新建</Link> */
export function buttonClass({ variant = "primary", size = "md", flush, className }: Shape = {}) {
  const look = LOOKS[variant];
  return mergeClasses(shapeClass(size, flush), look.rest, look.live, className);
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
 * 按钮 Button。一屏只放一个 primary；danger-solid 只用在二次确认里。
 * 工具栏和表单用 md，表格行内用 sm，登录这类独立页面用 lg
 */
export function Button({
  variant = "primary",
  size = "md",
  flush,
  icon: Icon,
  trailingIcon: TrailingIcon,
  loading = false,
  disabled = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const { icon } = SIZES[size];
  const look = LOOKS[variant];
  return (
    <BaseButton
      {...rest}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      className={
        disabled
          ? mergeClasses(
              shapeClass(size, flush),
              "text-ui-text-disabled",
              variant !== "ghost" && "bg-ui-bg-disabled",
              className,
            )
          : loading
            ? mergeClasses(shapeClass(size, flush), look.rest, className)
            : buttonClass({ variant, size, flush, className })
      }
    >
      {loading && !disabled ? (
        <Spinner size={16} tone={look.spinner} />
      ) : (
        Icon && <Icon size={icon} className="shrink-0" />
      )}
      {children}
      {TrailingIcon && <TrailingIcon size={icon} className="shrink-0" />}
    </BaseButton>
  );
}
