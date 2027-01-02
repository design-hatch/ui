import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import { IconSlot } from "../parts/icon-slot.tsx";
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
import { Spinner } from "../feedback/spinner.tsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "lg" | "xl";

type Look = {
  /** 平时的样子，加载中也是它 */
  rest: string;
  /** 能点的时候才加：悬停、按下 */
  live: string;
  disabled: string;
  /** 放在 <fieldset disabled> 里，样子和 disabled 一样。加载中的不换 */
  locked: string;
  /** 转圈的颜色，和下面那一圈有多淡 */
  spinner?: string;
};

const softLive = cx(layer, layerHover);
const gray = "bg-ui-bg-disabled text-ui-text-disabled";
const lockedGray = cx(lockedText, lockedFill);

const LOOKS: Record<ButtonVariant, Look> = {
  primary: {
    rest: "bg-(--ui-solid-bg) text-(--ui-solid-text)",
    live: "transition-colors duration-ui-fast hover:bg-(--ui-solid-bg-hover) active:bg-(--ui-solid-bg-pressed)",
    disabled: "bg-(--ui-solid-disabled-bg) text-(--ui-solid-disabled-text)",
    locked:
      "in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:bg-(--ui-solid-disabled-bg) in-[fieldset:disabled]:text-(--ui-solid-disabled-text)",
    spinner: "text-(--ui-solid-spinner) [--ui-spinner-track:0.3]",
  },
  secondary: {
    rest: "bg-(--ui-soft-bg) text-(--ui-soft-text) shadow-(--ui-soft-shadow)",
    live: softLive,
    disabled: gray,
    locked: lockedGray,
    spinner: "text-(--ui-soft-spinner) [--ui-spinner-track:0.2]",
  },
  ghost: {
    rest: "text-(--ui-link-text)",
    live: softLive,
    disabled: "text-ui-text-disabled",
    locked: lockedText,
  },
  danger: {
    rest: "bg-ui-error-solid text-ui-error-on-solid",
    live: "transition-colors duration-ui-fast hover:bg-ui-error-solid-hover active:bg-ui-error-solid-pressed",
    disabled: gray,
    locked: lockedGray,
    // 跟着按钮的字：高对比度下字换成系统的颜色，写死的白色会看不见
    spinner: "text-current [--ui-spinner-track:0.3]",
  },
};

const SIZES = {
  md: { box: "min-h-ui-control-md px-4 text-ui-md", icon: 16 },
  lg: { box: "min-h-ui-control-lg px-5 text-ui-lg", icon: 20 },
  xl: { box: "min-h-ui-control-xl px-8 text-ui-xl", icon: 20 },
} as const;

type Shape = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

const shapeClass = (size: ButtonSize) =>
  cx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-ui-full font-ui-semibold whitespace-nowrap",
    // 高对比度下没有底色，描一圈边才看得出是按钮
    "forced-colors:border",
    SIZES[size].box,
    focusRing,
  );

/** 要让别的元素长得像按钮时用它的类名。跳转直接给 Button 传 href，不用它 */
export const buttonClass = ({ variant = "primary", size = "lg", className }: Shape = {}) =>
  mergeClasses(
    shapeClass(size),
    LOOKS[variant].rest,
    LOOKS[variant].live,
    LOOKS[variant].locked,
    className,
  );

type Content = Shape & {
  /** 写好的图标，例如 <Play />，大小由按钮定 */
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  children: ReactNode;
};

type ActionProps = Content &
  Omit<
    ComponentProps<typeof BaseButton>,
    keyof Content | "style" | "href" | "focusableWhenDisabled"
  > & {
    href?: undefined;
    /** 进行中：前面的图标换成转圈，不能再点，焦点还留在按钮上 */
    loading?: boolean;
  };

type LinkProps = Content & Omit<NavLinkProps, keyof Content | "style">;

/** 传 href 就是链接，不传就是按钮 */
export type ButtonProps = ActionProps | LinkProps;

/**
 * 按钮 Button。一屏只放一个 primary，页面上同一个行动始终用同一句文案。
 * 首屏和行动引导用 xl，表单和卡片用 lg，顶部导航用 md。放在白色面板、照片、品牌色上时自己换颜色，见 docs/conventions.md
 */
export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const {
      variant = "primary",
      size = "lg",
      icon,
      trailingIcon,
      className,
      children,
      ...rest
    } = props;
    return (
      <NavLink {...rest} className={buttonClass({ variant, size, className })}>
        {icon && <IconSlot size={SIZES[size].icon}>{icon}</IconSlot>}
        {children}
        {trailingIcon && <IconSlot size={SIZES[size].icon}>{trailingIcon}</IconSlot>}
      </NavLink>
    );
  }
  const {
    variant = "primary",
    size = "lg",
    icon,
    trailingIcon,
    loading = false,
    disabled = false,
    className,
    children,
    ...rest
  } = props;
  const look = LOOKS[variant];
  const iconSize = SIZES[size].icon;
  return (
    <BaseButton
      {...rest}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      className={
        disabled
          ? mergeClasses(shapeClass(size), look.disabled, className)
          : loading
            ? mergeClasses(shapeClass(size), look.rest, className)
            : buttonClass({ variant, size, className })
      }
    >
      {loading && !disabled ? (
        <Spinner size={iconSize} className={look.spinner} />
      ) : (
        icon && <IconSlot size={iconSize}>{icon}</IconSlot>
      )}
      {children}
      {trailingIcon && <IconSlot size={iconSize}>{trailingIcon}</IconSlot>}
    </BaseButton>
  );
}
