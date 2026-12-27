"use client";

import { Image } from "lucide-react";
import type { ReactNode } from "react";
import { ActionTarget, stretched, type Target } from "@/components/ui/action-target";
import { cx, type IconComponent } from "@/components/ui/lib";
import { Thumb } from "@/components/ui/parts/thumb";

type CardContent = {
  title: string;
  /** 带封面的写在标题右边，例如“昨天更新”；纯文字的写在标题下面 */
  description?: string;
  /** 右上角的操作，悬停和键盘停到时才出现：IconButton 用 sm，带封面的用 elevated */
  actions?: ReactNode;
} & (
  | {
      /** 封面图片的地址。还没有图时传 null，画渐变的占位 */
      cover: string | null;
      /** 封面多高，默认 128 */
      coverHeight?: number;
      icon?: undefined;
    }
  | { cover?: undefined; coverHeight?: undefined; icon?: IconComponent }
);

export type CardProps = CardContent &
  Target & {
    /** 选中的描边，画在里面 */
    selected?: boolean;
    className?: string;
  };

/**
 * 卡片 Card：图片、模板这类要看缩略图的用，直接放在窗口底色上；文字为主的用列表或表格。
 * 单独一张时整张能点；一批里能选、能拖的放进 CardGrid
 */
export function Card({ href, onClick, selected = false, className, ...content }: CardProps) {
  const live = href !== undefined || !!onClick;
  return (
    <CardFace
      {...content}
      selected={selected}
      live={live}
      className={cx("relative", className)}
      title={
        <ActionTarget
          href={href}
          onClick={onClick}
          pressed={href === undefined && selected ? true : undefined}
          className={cx(
            "block max-w-full truncate",
            live && cx(stretched, "after:rounded-ui-xl focus-visible:after:outline-offset-2"),
          )}
        >
          {content.title}
        </ActionTarget>
      }
    />
  );
}

/** 平时收着，鼠标或键盘停到卡片里才出现；触屏没有悬停，一直露着 */
const onHover =
  "z-1 flex opacity-0 transition-opacity duration-ui-fast group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100";

function CardFace({
  title,
  description,
  actions,
  cover,
  coverHeight = 128,
  icon: Icon,
  selected,
  live,
  className,
}: Omit<CardContent, "title" | "cover" | "coverHeight" | "icon"> & {
  title: ReactNode;
  cover?: string | null;
  coverHeight?: number;
  icon?: IconComponent;
  selected: boolean;
  live: boolean;
  className?: string;
}) {
  const heading = (
    <span className="min-w-0 flex-1 text-ui-sm font-semibold text-ui-text-primary">{title}</span>
  );
  const box = cx(
    "group/card flex min-w-0 flex-col rounded-ui-xl bg-ui-bg-surface shadow-ui-sm select-none forced-colors:border",
    live && "transition-shadow duration-ui-fast hover:shadow-ui-md",
    selected &&
      "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border-2 before:border-ui-border-selected in-data-window-inactive:before:border-ui-border-strong",
    className,
  );
  if (cover === undefined)
    return (
      <div className={cx(box, "gap-1 p-4")}>
        <div className="flex min-h-6 items-center gap-2">
          {Icon && <Icon size={16} className="shrink-0 text-ui-brand-text" />}
          {heading}
          {actions && <span className={cx(onHover, "relative")}>{actions}</span>}
        </div>
        {description && (
          <span title={description} className="truncate text-ui-xs text-ui-text-secondary">
            {description}
          </span>
        )}
      </div>
    );
  return (
    <div className={cx(box, "p-2")}>
      <div className="relative" style={{ height: coverHeight }}>
        <Thumb src={cover} icon={Image} className="size-full" />
        {actions && <span className={cx(onHover, "absolute top-2 right-2")}>{actions}</span>}
      </div>
      <div className="flex min-h-7 items-center gap-2 px-1 pt-2">
        {heading}
        {description && (
          <span className="max-w-1/2 shrink-0 truncate text-ui-xs text-ui-text-secondary">
            {description}
          </span>
        )}
      </div>
    </div>
  );
}
