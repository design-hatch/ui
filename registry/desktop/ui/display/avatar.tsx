"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { User } from "lucide-react";
import { cx, type IconComponent, onPicked } from "@/components/ui/lib";

const SIZES = {
  md: { box: "size-8 text-ui-sm", icon: 16 },
  sm: { box: "size-6 text-ui-2xs", icon: 12 },
  lg: { box: "size-10 text-ui-lg", icon: 20 },
  xl: { box: "size-16 text-ui-3xl", icon: 32 },
} as const;

const letters = new Intl.Segmenter("zh", { granularity: "grapheme" });

/** 看到的第一个字。旗帜、组合的表情由几个字符拼成，不拆开 */
const firstLetter = (name: string) => letters.segment(name.trim()).containing(0)?.segment;

export type AvatarProps = {
  /** 姓名：没有图片时取第一个字。是空的就画一个人形图标 */
  name: string;
  src?: string;
  /** 群聊、机器账号这类没有姓名可取的，用图标 */
  icon?: IconComponent;
  /** 32、24、40、64。表格和单行列表里用 sm，双行列表用 md */
  size?: keyof typeof SIZES;
  /** 直接放在窗口底色上时用 surface，不然和背景太近，例如聊天里对方的头像 */
  tone?: "brand" | "surface";
  /** 旁边没有写姓名时传 true，让读屏念出来 */
  labelled?: boolean;
  className?: string;
};

/** 头像 Avatar：优先用图片，图片没加载出来时换成姓名的第一个字。放在选中的行里会自己换成白底 */
export function Avatar({
  name,
  src,
  icon,
  size = "md",
  tone = "brand",
  labelled = false,
  className,
}: AvatarProps) {
  const look = SIZES[size];
  const letter = icon ? undefined : firstLetter(name);
  const Icon = icon ?? User;
  return (
    <BaseAvatar.Root
      role={labelled ? "img" : undefined}
      aria-label={labelled ? name : undefined}
      aria-hidden={!labelled || undefined}
      className={cx(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-ui-full leading-none font-semibold select-none forced-colors:border",
        letter ? "text-ui-brand-text" : "text-ui-text-secondary",
        tone === "surface"
          ? "bg-ui-bg-surface"
          : letter
            ? cx("bg-ui-brand-muted", onPicked)
            : // 本来就是灰的，窗口失去焦点时选中的行也变灰，所以一直换白底
              "bg-ui-bg-sunken in-data-picked:bg-ui-bg-surface",
        look.box,
        className,
      )}
    >
      {src && (
        <BaseAvatar.Image src={src} alt="" draggable={false} className="size-full object-cover" />
      )}
      <BaseAvatar.Fallback className="inline-flex">
        {letter ?? <Icon size={look.icon} />}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
