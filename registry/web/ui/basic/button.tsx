import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import { IconSlot } from "@/components/ui/parts/icon-slot";
import { cx, focusRing, layer, layerHover } from "@/components/ui/lib";
import { NavLink, type NavLinkProps } from "@/components/ui/nav-link";
import { Spinner, type SpinnerProps } from "@/components/ui/spinner";

export type ButtonVariant = "primary" | "secondary" | "elevated" | "ghost" | "inverse" | "danger";
export type ButtonSize = "md" | "lg" | "xl";

type Look = {
  /** 平时的样子，加载中也是它 */
  rest: string;
  /** 能点的时候才加：悬停、按下 */
  live: string;
  disabled: string;
  spinner: SpinnerProps["tone"];
};

const softLive = cx(layer, layerHover);
const gray = "bg-ui-bg-disabled text-ui-text-disabled";

const LOOKS: Record<ButtonVariant, Look> = {
  primary: {
    rest: "bg-ui-brand-solid text-ui-brand-on-solid",
    live: "transition-colors duration-ui-fast hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed",
    disabled: gray,
    spinner: "inverse",
  },
  secondary: {
    rest: "bg-ui-brand-muted text-ui-brand-text",
    live: softLive,
    disabled: gray,
    spinner: "brand",
  },
  elevated: {
    rest: "bg-ui-bg-raised text-ui-text-primary shadow-ui-sm",
    live: softLive,
    disabled: gray,
    spinner: "neutral",
  },
  ghost: {
    rest: "text-ui-brand-text",
    live: softLive,
    disabled: "text-ui-text-disabled",
    spinner: "brand",
  },
  inverse: {
    rest: "bg-ui-brand-on-solid text-ui-brand-solid",
    // 白底在深色下也不变，叠的颜色不能跟着主题换成白的
    live: cx(
      layer,
      "hover:after:bg-(--ui-palette-neutral-900)/4 active:after:bg-(--ui-palette-neutral-900)/9 focus-visible:outline-ui-brand-on-solid",
    ),
    disabled: "bg-ui-brand-on-solid text-ui-brand-solid opacity-40",
    spinner: "brand",
  },
  danger: {
    rest: "bg-ui-error-solid text-ui-error-on-solid",
    live: "transition-colors duration-ui-fast hover:bg-ui-error-solid-hover active:bg-ui-error-solid-pressed",
    disabled: gray,
    spinner: "inverse",
  },
};

const SIZES = {
  md: { box: "min-h-10 px-4 text-ui-md", icon: 16 },
  lg: { box: "min-h-12 px-5 text-ui-lg", icon: 20 },
  xl: { box: "min-h-14 px-8 text-ui-xl", icon: 20 },
} as const;

type Shape = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 只用来排布，例如 flex-1、w-full */
  className?: string;
};

const shapeClass = (size: ButtonSize) =>
  cx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-ui-full font-semibold whitespace-nowrap",
    // 高对比度下没有底色，描一圈边才看得出是按钮
    "forced-colors:border",
    SIZES[size].box,
    focusRing,
  );

/** 要让别的元素长得像按钮时用它的类名。跳转直接给 Button 传 href，不用它 */
export const buttonClass = ({ variant = "primary", size = "lg", className }: Shape = {}) =>
  cx(shapeClass(size), LOOKS[variant].rest, LOOKS[variant].live, className);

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
 * 首屏和行动引导用 xl，表单和卡片用 lg，顶部导航用 md。elevated 只放在页面底色上，白色面板里的次要操作用 secondary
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
          ? cx(shapeClass(size), look.disabled, className)
          : loading
            ? cx(shapeClass(size), look.rest, className)
            : buttonClass({ variant, size, className })
      }
    >
      {loading && !disabled ? (
        <Spinner size={iconSize} tone={look.spinner} />
      ) : (
        icon && <IconSlot size={iconSize}>{icon}</IconSlot>
      )}
      {children}
      {trailingIcon && <IconSlot size={iconSize}>{trailingIcon}</IconSlot>}
    </BaseButton>
  );
}
