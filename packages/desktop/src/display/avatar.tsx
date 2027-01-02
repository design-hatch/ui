"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { User } from "lucide-react";
import { type ReactNode, use } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { AvatarSize } from "../parts/avatar-size.ts";
import { BadgeSlot } from "../parts/badge-slot.ts";

const SIZES = {
  md: {
    box: "size-8 text-ui-sm",
    icon: 16,
    badge: { top: "-top-2 -right-1", bottom: "-right-1 -bottom-2.25" },
  },
  sm: {
    box: "size-6 text-ui-2xs",
    icon: 12,
    badge: { top: "top-0 right-0", bottom: "right-0 bottom-0" },
  },
  lg: {
    box: "size-10 text-ui-lg",
    icon: 20,
    badge: { top: "-top-1.25 -right-1", bottom: "-right-1 -bottom-1.5" },
  },
  xl: {
    box: "size-16 text-ui-3xl",
    icon: 32,
    badge: { top: "top-0.25 right-0", bottom: "right-0 bottom-0.25" },
  },
} as const;

// 圆点的圆心落在头像的圆边上，斜 45°
const DOT_PLACES = {
  top: "has-data-dot:top-[14.65%] has-data-dot:right-[14.65%]",
  bottom: "has-data-dot:right-[14.65%] has-data-dot:bottom-[14.65%]",
};

const letters = new Intl.Segmenter("zh", { granularity: "grapheme" });

/** 看到的第一个字。旗帜、组合的表情由几个字符拼成，不拆开 */
const firstLetter = (name: string) => letters.segment(name.trim()).containing(0)?.segment;

export type AvatarProps = {
  /** 姓名：没有图片时取第一个字。是空的就画一个人形图标 */
  name: string;
  /** 图片的地址 */
  image?: string;
  /** 群聊、机器账号这类没有姓名可取的，用图标 */
  icon?: IconComponent;
  /** 32、24、40、64。表格和单行列表里用 sm，双行列表用 md */
  size?: keyof typeof SIZES;
  /** 旁边没有写姓名时传 true，让读屏念出来 */
  labelled?: boolean;
  /** 叠在角上的角标，一般放 Badge，例如表示在线的圆点。没有时不传。自己画的圆点加上 data-dot，才会落在圆边上 */
  badge?: ReactNode;
  /** 角标在右上角还是右下角 */
  badgePosition?: "top" | "bottom";
  className?: string;
};

/** 头像 Avatar：优先用图片，图片没加载出来时换成姓名的第一个字。直接放在窗口底色上、放在选中的行里，都会自己换成白底 */
export function Avatar({
  name,
  image,
  icon,
  size: own,
  labelled = false,
  badge,
  badgePosition = "top",
  className,
}: AvatarProps) {
  const size = own ?? use(AvatarSize) ?? "md";
  const look = SIZES[size];
  const letter = icon ? undefined : firstLetter(name);
  const Icon = icon ?? User;
  const avatar = (
    <BaseAvatar.Root
      role={labelled ? "img" : undefined}
      aria-label={labelled ? name : undefined}
      aria-hidden={!labelled || undefined}
      className={mergeClasses(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-ui-full font-ui-semibold select-none forced-colors:border",
        letter ? "text-ui-brand-text" : "text-ui-text-secondary",
        letter
          ? "bg-(--ui-avatar-bg,var(--color-ui-brand-muted))"
          : "bg-(--ui-avatar-bg,var(--ui-neutral-bg,var(--color-ui-bg-sunken)))",
        look.box,
        // 写在字号后面：字号自己带着行高
        "leading-none",
        !badge && className,
      )}
    >
      {image && (
        <BaseAvatar.Image src={image} alt="" draggable={false} className="size-full object-cover" />
      )}
      <BaseAvatar.Fallback className="inline-flex">
        {letter ?? <Icon size={look.icon} />}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
  if (!badge) return avatar;
  return (
    <span className={mergeClasses("relative inline-flex shrink-0 rounded-ui-full", className)}>
      {avatar}
      <span
        className={cx(
          // 数字和字右边不动，往左长，不盖住头像里的字
          "absolute flex w-max items-center justify-center has-data-dot:size-0",
          "*:ring-2 *:ring-(color:--ui-ground)",
          look.badge[badgePosition],
          DOT_PLACES[badgePosition],
        )}
      >
        {size === "sm" ? <BadgeSlot value="small">{badge}</BadgeSlot> : badge}
      </span>
    </span>
  );
}
