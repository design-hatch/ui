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
import { Tooltip, type TooltipProps } from "../feedback/tooltip.tsx";

export type IconButtonVariant = "ghost" | "subtle" | "elevated" | "primary";

const softLive = cx(layer, layerHover);
const gray = "bg-ui-bg-disabled text-ui-text-disabled";
const grayRing = "ring-ui-bg-disabled";
const lockedGray = cx(lockedText, lockedFill);
const lockedRing = "in-[fieldset:disabled]:ring-ui-bg-disabled";

type Style = {
  live: string;
  disabled: string;
  /** 放在 <fieldset disabled> 里，样子和 disabled 一样 */
  locked: string;
  /** 角标外面那一圈，和按钮的底色一样。禁用时底色换了，也跟着换 */
  ring: { live: string; disabled: string };
};

const LOOKS: Record<IconButtonVariant, Style> = {
  ghost: {
    live: cx("text-(--ui-ground-text)", softLive),
    disabled: "text-ui-text-disabled",
    locked: lockedText,
    ring: { live: "ring-(--ui-ground)", disabled: "ring-(--ui-ground)" },
  },
  subtle: {
    live: cx(
      "bg-(--ui-subtle-bg) text-(--ui-subtle-text)",
      layer,
      "hover:after:bg-(--ui-subtle-hover) active:after:bg-(--ui-subtle-pressed)",
    ),
    disabled: "bg-(--ui-subtle-disabled-bg) text-(--ui-subtle-disabled-text)",
    locked:
      "in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:bg-(--ui-subtle-disabled-bg) in-[fieldset:disabled]:text-(--ui-subtle-disabled-text)",
    ring: {
      live: "ring-(--ui-subtle-bg) in-[fieldset:disabled]:ring-(--ui-subtle-disabled-bg)",
      disabled: "ring-(--ui-subtle-disabled-bg)",
    },
  },
  elevated: {
    live: cx("bg-ui-bg-raised text-ui-text-primary shadow-ui-sm", softLive),
    disabled: gray,
    locked: lockedGray,
    ring: { live: cx("ring-ui-bg-raised", lockedRing), disabled: grayRing },
  },
  primary: {
    live: "bg-ui-brand-solid text-ui-brand-on-solid transition-colors duration-ui-fast hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed",
    disabled: gray,
    locked: lockedGray,
    ring: { live: cx("ring-ui-brand-solid", lockedRing), disabled: grayRing },
  },
};

// 角标里的数字压住图标顶上 3，一位数的圆心对着图标的右边
const SIZES = {
  // 触屏上不到 44 的，点按的范围往外扩
  sm: {
    box: "size-(--height-ui-control-sm) pointer-coarse:before:-inset-1.5",
    icon: 16,
    badge: "right-[calc(50%-17px)] bottom-[calc(50%+5px)]",
  },
  md: {
    box: "size-(--height-ui-control-md) pointer-coarse:before:-inset-0.5",
    icon: 20,
    badge: "right-[calc(50%-19px)] bottom-[calc(50%+7px)]",
  },
  lg: {
    box: "size-(--height-ui-control-lg)",
    icon: 24,
    badge: "right-[calc(50%-21px)] bottom-[calc(50%+9px)]",
  },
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
  /** 图标右上角，例如 <Badge count={3} />。有几条没看也要写进 label，读屏才会念 */
  badge?: ReactNode;
  /** 例如 ml-auto、rounded-ui-lg */
  className?: string;
};

type Taken = keyof Look | "style" | "children" | "aria-label";

/** 传 href 就是链接，不传就是按钮 */
export type IconButtonProps =
  | (Look & Omit<ComponentProps<typeof BaseButton>, Taken | "href"> & { href?: undefined })
  | (Look & Omit<NavLinkProps, Taken>);

/** 图标按钮 IconButton：只在图标含义明确时用。压在照片、视频上用 subtle，外面那块写 ground-ui-media，底会变成半透明的黑 */
export function IconButton(props: IconButtonProps) {
  const { icon, label, tooltip = "top", variant = "ghost", size = "md", badge, className } = props;
  const look = LOOKS[variant];
  const disabled = props.href === undefined && props.disabled;
  const shared = {
    "aria-label": label,
    className: mergeClasses(
      "inline-flex shrink-0 items-center justify-center rounded-ui-full pointer-coarse:before:absolute",
      disabled ? cx("relative", look.disabled) : cx(look.live, look.locked),
      variant === "primary" && !disabled && "relative",
      // 高对比度下没有底色，描一圈边。ghost 平时也没有底，不描
      variant !== "ghost" && "forced-colors:border",
      // 压在照片上的是半透明底，高对比度下图标换成了系统的颜色，底也要不透明才看得清
      variant === "subtle" && "forced-colors:bg-[Canvas]",
      SIZES[size].box,
      focusRing,
      className,
    ),
    children: (
      <>
        <IconSlot size={SIZES[size].icon}>{icon}</IconSlot>
        {badge && (
          // 数字右边不动，往左长，不碰到旁边的；圆点在图标的右上角
          <span
            className={cx(
              "pointer-events-none absolute flex w-max rounded-ui-full ring-2 empty:hidden",
              disabled ? look.ring.disabled : look.ring.live,
              SIZES[size].badge,
              "has-data-dot:right-auto has-data-dot:bottom-[calc(50%+2px)] has-data-dot:left-[calc(50%+2px)]",
            )}
          >
            {badge}
          </span>
        )}
      </>
    ),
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
  badge: _badge,
  className: _className,
  ...others
}: Props) {
  return others;
}
