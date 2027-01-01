import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import { IconSlot } from "../parts/icon-slot.tsx";
import { cx, focusRing, layer, layerHover } from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";
import { Tooltip, type TooltipProps } from "../feedback/tooltip.tsx";

export type IconButtonVariant = "ghost" | "subtle" | "elevated" | "primary" | "media";

const softLive = cx(layer, layerHover);
const gray = "bg-ui-bg-disabled text-ui-text-disabled";

const LOOKS: Record<IconButtonVariant, { live: string; disabled: string }> = {
  ghost: { live: cx("text-(--ui-ground-text)", softLive), disabled: "text-ui-text-disabled" },
  subtle: { live: cx("bg-ui-bg-sunken text-ui-text-primary", softLive), disabled: gray },
  elevated: {
    live: cx("bg-ui-bg-raised text-ui-text-primary shadow-ui-sm", softLive),
    disabled: gray,
  },
  primary: {
    live: "bg-ui-brand-solid text-ui-brand-on-solid transition-colors duration-ui-fast hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed",
    disabled: gray,
  },
  media: {
    // 压在照片上，不随深浅色切换。加 dark 是为了取深色下叠的那层白。
    // 高对比度下图标换成系统的颜色，底色也要换成不透明的，深色照片上才看得清
    live: cx(
      "dark bg-ui-bg-media-overlay text-ui-text-on-media focus-visible:outline-ui-text-on-media forced-colors:bg-[Canvas]",
      layer,
      "hover:after:bg-ui-bg-pressed active:after:bg-ui-text-on-media/22",
    ),
    disabled: "bg-ui-bg-media-overlay text-ui-text-on-media opacity-40 forced-colors:bg-[Canvas]",
  },
};

const SIZES = {
  // 触屏上不到 44 的，点按的范围往外扩
  sm: { box: "size-(--height-ui-control-sm) pointer-coarse:before:-inset-1.5", icon: 16 },
  md: { box: "size-(--height-ui-control-md) pointer-coarse:before:-inset-0.5", icon: 20 },
  lg: { box: "size-(--height-ui-control-lg)", icon: 24 },
} as const;

type Look = {
  /** 写好的图标，例如 <Menu /> */
  icon: ReactNode;
  /** 名称：读屏念它，悬停时也用文字提示写出来 */
  label: string;
  /** 文字提示出现在哪一边；旁边已经写着名称时传 false */
  tooltip?: TooltipProps["placement"] | false;
  variant?: IconButtonVariant;
  size?: keyof typeof SIZES;
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

type Taken = keyof Look | "style" | "children" | "aria-label";

/** 传 href 就是链接，不传就是按钮 */
export type IconButtonProps =
  | (Look & Omit<ComponentProps<typeof BaseButton>, Taken | "href"> & { href?: undefined })
  | (Look & Omit<NavLinkProps, Taken>);

/** 图标按钮 IconButton：只在图标含义明确时用。media 用在照片和视频上 */
export function IconButton(props: IconButtonProps) {
  const { icon, label, tooltip = "top", variant = "ghost", size = "md", className } = props;
  const look = LOOKS[variant];
  const disabled = props.href === undefined && props.disabled;
  const shared = {
    "aria-label": label,
    className: cx(
      "inline-flex shrink-0 items-center justify-center rounded-ui-full pointer-coarse:before:absolute",
      disabled ? cx("relative", look.disabled) : look.live,
      variant === "primary" && !disabled && "relative",
      // 高对比度下没有底色，描一圈边。ghost 平时也没有底，不描
      variant !== "ghost" && "forced-colors:border",
      SIZES[size].box,
      focusRing,
      className,
    ),
    children: <IconSlot size={SIZES[size].icon}>{icon}</IconSlot>,
  };
  const target =
    props.href === undefined ? (
      <BaseButton {...rest(props)} {...shared} />
    ) : (
      <NavLink {...rest(props)} {...shared} />
    );
  if (tooltip === false) return target;
  return (
    <Tooltip label={label} placement={tooltip}>
      {target}
    </Tooltip>
  );
}

/** 去掉只管样子的几个，剩下的交给按钮或链接 */
function rest<Props extends Look>({
  icon: _icon,
  label: _label,
  tooltip: _tooltip,
  variant: _variant,
  size: _size,
  className: _className,
  ...others
}: Props) {
  return others;
}
