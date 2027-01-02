"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ReactNode } from "react";
import { IconSlot } from "../parts/icon-slot.tsx";
import { cx, mergeClasses } from "../common/lib.ts";

const SIZES = {
  sm: {
    box: "size-8 text-ui-sm",
    icon: 16,
    badge: { top: "-top-2.5 -right-1", bottom: "-right-1 -bottom-2.75" },
  },
  md: {
    box: "size-10 text-ui-lg",
    icon: 20,
    badge: { top: "-top-1.75 -right-1", bottom: "-right-1 -bottom-2" },
  },
  lg: {
    box: "size-14 text-ui-2xl",
    icon: 28,
    badge: { top: "-top-0.25 -right-0.25", bottom: "-right-0.25 -bottom-0.5" },
  },
  xl: {
    box: "size-20 text-ui-4xl",
    icon: 36,
    badge: { top: "top-0.75 right-0.75", bottom: "right-0.75 bottom-0.75" },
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
  /** 图片的地址。没加载出来时显示姓名的第一个字 */
  image?: string;
  /** 没有姓名可取的，用写好的图标，例如 <UserRound /> */
  icon?: ReactNode;
  size?: keyof typeof SIZES;
  /** 叠在角上，放 Badge，例如 <Badge tone="success" className="size-3" />。描边跟着下面的底色。自己画的圆点加上 data-dot，才会落在圆边上 */
  badge?: ReactNode;
  /** 角标在右上还是右下。数字放右上，表示状态的圆点放右下 */
  badgePosition?: "top" | "bottom";
  /** 旁边没有写姓名时传 true，让读屏念姓名。角标也要念时把整句写出来，例如“陆远，在线” */
  labelled?: boolean | string;
  /** 例如 ml-auto */
  className?: string;
};

const letters = new Intl.Segmenter("zh", { granularity: "grapheme" });

/** 看到的第一个字。旗帜、组合的表情由几个字符拼成，不拆开 */
const firstLetter = (name: string) => letters.segment(name.trim()).containing(0)?.segment;

/** 头像 Avatar：优先用图片，图片没加载出来时换成姓名的第一个字 */
export function Avatar({
  name,
  image,
  icon,
  size = "md",
  badge,
  badgePosition = "top",
  labelled = false,
  className,
}: AvatarProps) {
  const look = SIZES[size];
  return (
    <span
      role={labelled ? "img" : undefined}
      aria-label={labelled ? (labelled === true ? name : labelled) : undefined}
      aria-hidden={!labelled || undefined}
      // 定死大小：外面竖着排时会被撑宽，角标就离开头像了
      className={mergeClasses("relative inline-flex size-fit shrink-0 rounded-ui-full", className)}
    >
      <BaseAvatar.Root
        className={cx(
          "inline-flex items-center justify-center overflow-hidden rounded-ui-full leading-none font-ui-semibold select-none forced-colors:border",
          icon
            ? "bg-(--ui-neutral-bg,var(--color-ui-bg-sunken)) text-ui-text-secondary inset-ring inset-ring-ui-border-subtle"
            : "bg-ui-brand-muted text-ui-brand-text",
          look.box,
        )}
      >
        {image && <BaseAvatar.Image src={image} alt="" className="size-full object-cover" />}
        <BaseAvatar.Fallback className="inline-flex">
          {icon ? <IconSlot size={look.icon}>{icon}</IconSlot> : firstLetter(name)}
        </BaseAvatar.Fallback>
      </BaseAvatar.Root>
      {badge && (
        <span
          className={cx(
            // 数字和字右边不动，往左长，不盖住头像里的字
            "absolute flex w-max items-center justify-center has-data-dot:size-0",
            "*:rounded-ui-full *:ring-2 *:ring-(--ui-ground)",
            look.badge[badgePosition],
            DOT_PLACES[badgePosition],
          )}
        >
          {badge}
        </span>
      )}
    </span>
  );
}
