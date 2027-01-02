"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ReactNode } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { BadgeSlot } from "../parts/badge-slot.ts";

const SIZES = {
  md: {
    box: "size-8 text-ui-md",
    icon: 16,
    badge: { top: "-top-2.5 -right-1", bottom: "-right-1 -bottom-2.75" },
  },
  sm: {
    box: "size-6 text-ui-xs",
    icon: 14,
    badge: { top: "top-0 right-0", bottom: "right-0 bottom-0" },
  },
  lg: {
    box: "size-10 text-ui-lg",
    icon: 20,
    badge: { top: "-top-1.75 -right-1", bottom: "-right-1 -bottom-2" },
  },
  xl: {
    box: "size-16 text-ui-3xl",
    icon: 32,
    badge: { top: "top-0 right-0", bottom: "right-0 bottom-0" },
  },
} as const;

// 圆点的圆心落在头像的圆边上，斜 45°
const DOT_PLACES = {
  top: "has-data-dot:top-[14.65%] has-data-dot:right-[14.65%]",
  bottom: "has-data-dot:right-[14.65%] has-data-dot:bottom-[14.65%]",
};

export type AvatarProps = {
  /** 姓名：没有图片时取第一个字 */
  name: string;
  /** 图片的地址 */
  image?: string;
  /** 机器账号这类没有姓名可取的，用图标 */
  icon?: IconComponent;
  /** 表格里用 sm，列表和顶部栏用 md，资料页用 xl */
  size?: keyof typeof SIZES;
  /** 旁边没有写姓名时传 true，让读屏念出来 */
  labelled?: boolean;
  /** 叠在角上的角标，例如 Badge。外面自动描一圈所在地方的底色，把它和头像分开。自己画的圆点加上 data-dot，才会落在圆边上 */
  badge?: ReactNode;
  /** 角标在哪个角：top 是右上角，例如数字；bottom 是右下角，例如表示状态的圆点 */
  badgePosition?: "top" | "bottom";
  className?: string;
};

/** 头像 Avatar：优先用图片，图片没加载出来时换成姓名的第一个字 */
export function Avatar({
  name,
  image,
  icon: Icon,
  size = "md",
  labelled = false,
  badge,
  badgePosition = "top",
  className,
}: AvatarProps) {
  const { box, icon, badge: place } = SIZES[size];
  const avatar = (
    <BaseAvatar.Root
      role={labelled ? "img" : undefined}
      aria-label={labelled ? name : undefined}
      aria-hidden={!labelled || undefined}
      className={mergeClasses(
        // 放在页面灰底上时换成白的，不然和背景太近
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-ui-full leading-none font-ui-semibold text-ui-brand-text select-none forced-colors:border",
        "bg-(--ui-avatar-bg,var(--color-ui-brand-muted))",
        box,
        className,
      )}
    >
      {image && <BaseAvatar.Image src={image} alt="" className="size-full object-cover" />}
      <BaseAvatar.Fallback>{Icon ? <Icon size={icon} /> : Array.from(name)[0]}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
  if (!badge) return avatar;
  return (
    // h-fit：放在一排里不跟着拉高，角标才贴着头像的角
    <span className="relative inline-flex h-fit shrink-0">
      {avatar}
      <span
        className={cx(
          // 数字和字右边不动，往左长，不盖住头像里的字
          "absolute flex w-max items-center justify-center has-data-dot:size-0",
          "*:rounded-ui-full *:ring-2 *:ring-(--ui-ground)",
          place[badgePosition],
          DOT_PLACES[badgePosition],
        )}
      >
        {size === "sm" ? <BadgeSlot value="small">{badge}</BadgeSlot> : badge}
      </span>
    </span>
  );
}
