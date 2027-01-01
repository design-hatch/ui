"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cx, type IconComponent } from "../common/lib.ts";

const SIZES = {
  md: { box: "size-8 text-ui-md", icon: 16 },
  sm: { box: "size-6 text-ui-xs", icon: 14 },
  lg: { box: "size-10 text-ui-lg", icon: 20 },
  xl: { box: "size-16 text-ui-3xl", icon: 32 },
} as const;

export type AvatarProps = {
  /** 姓名：没有图片时取第一个字 */
  name: string;
  src?: string;
  /** 机器账号这类没有姓名可取的，用图标 */
  icon?: IconComponent;
  /** 表格里用 sm，列表和顶部栏用 md，资料页用 xl */
  size?: keyof typeof SIZES;
  /** 旁边没有写姓名时传 true，让读屏念出来 */
  labelled?: boolean;
};

/** 头像 Avatar：优先用图片，图片没加载出来时换成姓名的第一个字 */
export function Avatar({ name, src, icon: Icon, size = "md", labelled = false }: AvatarProps) {
  const { box, icon } = SIZES[size];
  return (
    <BaseAvatar.Root
      role={labelled ? "img" : undefined}
      aria-label={labelled ? name : undefined}
      aria-hidden={!labelled || undefined}
      className={cx(
        // 放在页面灰底上时换成白的，不然和背景太近
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-ui-full leading-none font-semibold text-ui-brand-text select-none forced-colors:border",
        "bg-(--ui-avatar-bg,var(--color-ui-brand-muted))",
        box,
      )}
    >
      {src && <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />}
      <BaseAvatar.Fallback>{Icon ? <Icon size={icon} /> : Array.from(name)[0]}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
