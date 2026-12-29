"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ReactNode } from "react";
import { IconSlot } from "@/components/ui/parts/icon-slot";
import { cx } from "@/components/ui/lib";

const SIZES = {
  sm: { box: "size-8 text-ui-sm", icon: 16, dot: "size-3" },
  md: { box: "size-10 text-ui-lg", icon: 20, dot: "size-3" },
  lg: { box: "size-14 text-ui-2xl", icon: 28, dot: "size-4" },
  xl: { box: "size-20 text-ui-4xl", icon: 36, dot: "size-4" },
} as const;

export type AvatarProps = {
  /** 姓名：没有图片时取第一个字 */
  name: string;
  src?: string;
  /** 没有姓名可取的，用写好的图标，例如 <UserRound /> */
  icon?: ReactNode;
  size?: keyof typeof SIZES;
  /** 右下角的绿点，表示在线。描边是白板的颜色，要放在白板或卡片上 */
  online?: boolean;
  /** 旁边没有写姓名时传 true，让读屏念出来 */
  labelled?: boolean;
};

const letters = new Intl.Segmenter("zh", { granularity: "grapheme" });

/** 看到的第一个字。旗帜、组合的表情由几个字符拼成，不拆开 */
const firstLetter = (name: string) => letters.segment(name.trim()).containing(0)?.segment;

/** 头像 Avatar：优先用图片，图片没加载出来时换成姓名的第一个字 */
export function Avatar({
  name,
  src,
  icon,
  size = "md",
  online = false,
  labelled = false,
}: AvatarProps) {
  const look = SIZES[size];
  return (
    <span
      role={labelled ? "img" : undefined}
      aria-label={labelled ? (online ? `${name}，在线` : name) : undefined}
      aria-hidden={!labelled || undefined}
      className="relative inline-flex shrink-0 rounded-ui-full"
    >
      <BaseAvatar.Root
        className={cx(
          "inline-flex items-center justify-center overflow-hidden rounded-ui-full leading-none font-semibold select-none forced-colors:border",
          icon
            ? "bg-ui-bg-sunken text-ui-text-secondary inset-ring inset-ring-ui-border-subtle"
            : "bg-ui-brand-muted text-ui-brand-text",
          look.box,
        )}
      >
        {src && <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />}
        <BaseAvatar.Fallback className="inline-flex">
          {icon ? <IconSlot size={look.icon}>{icon}</IconSlot> : firstLetter(name)}
        </BaseAvatar.Fallback>
      </BaseAvatar.Root>
      {online && (
        <span
          className={cx(
            "absolute right-0 bottom-0 rounded-ui-full bg-ui-success-solid ring-2 ring-ui-bg-surface forced-colors:bg-[Highlight]",
            look.dot,
          )}
        />
      )}
    </span>
  );
}
