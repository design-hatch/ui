"use client";

import { Image } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo } from "react";
import { ActionTarget, stretched, type Target } from "@/components/ui/action-target";
import { cx, focusOuter, type IconComponent } from "@/components/ui/lib";
import { showWhole } from "@/components/ui/parts/file-label";
import { FilesGrid, type GridProps } from "@/components/ui/parts/files-grid";
import { itemActions, itemDrop } from "@/components/ui/parts/item-look";
import { RenameField } from "@/components/ui/parts/rename-field";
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
      name={content.title}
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
  name,
  title,
  description,
  actions,
  cover,
  coverHeight = 128,
  icon: Icon,
  selected,
  live,
  stop,
  className,
  ...rest
}: Omit<CardContent, "title" | "cover" | "coverHeight" | "icon"> &
  Omit<ComponentProps<"div">, "title" | "children"> & {
    /** 标题的全文，截断了鼠标停上去时写 */
    name: string;
    /** 标题那一格放什么：文字、按钮，或者改名的输入框 */
    title: ReactNode;
    cover?: string | null;
    coverHeight?: number;
    icon?: IconComponent;
    selected: boolean;
    live: boolean;
    /** 只在宫格里传：键盘是不是停在这一张。“更多”只有这一张的能用 Tab 走到 */
    stop?: boolean;
  }) {
  const heading = (
    <span
      onPointerEnter={showWhole(name)}
      className="flex min-w-0 flex-1 text-ui-sm font-semibold text-ui-text-primary"
    >
      {title}
    </span>
  );
  const more = (place: string) =>
    actions && (
      <span
        data-collection-off={stop === undefined ? undefined : ""}
        className={cx(
          stop === undefined
            ? onHover
            : cx("z-1 flex pointer-coarse:visible pointer-coarse:opacity-100", itemActions(stop)),
          place,
        )}
      >
        {actions}
      </span>
    );
  const box = cx(
    "group/card group/item flex min-w-0 flex-col rounded-ui-xl bg-ui-bg-surface shadow-ui-sm select-none forced-colors:border",
    live && "transition-shadow duration-ui-fast hover:shadow-ui-md",
    selected &&
      "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border-2 before:border-ui-border-selected in-data-window-inactive:before:border-ui-border-strong",
    className,
  );
  const text = cover === undefined;
  return (
    <div {...rest} className={cx(box, text ? "p-4" : "p-2")}>
      {/* 宫格里外面一层是一行，内容都在这一格里 */}
      <div
        role={stop === undefined ? undefined : "gridcell"}
        className={cx("flex min-w-0 flex-col", text && "gap-1")}
      >
        {text ? (
          <>
            <div className="flex min-h-6 items-center gap-2">
              {Icon && <Icon size={16} className="shrink-0 text-ui-brand-text" />}
              {heading}
              {more("relative")}
            </div>
            {description && (
              <span title={description} className="truncate text-ui-xs text-ui-text-secondary">
                {description}
              </span>
            )}
          </>
        ) : (
          <>
            <div className="relative" style={{ height: coverHeight }}>
              <Thumb src={cover} icon={Image} className="size-full" />
              {more("absolute top-2 right-2")}
            </div>
            <div className="flex min-h-7 items-center gap-2 px-1 pt-2">
              {heading}
              {description && (
                <span className="max-w-1/2 shrink-0 truncate text-ui-xs text-ui-text-secondary">
                  {description}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** 宫格里的一张。带封面和纯文字的不要混在一起，一格的高度是一样的 */
export type CardEntry = Omit<CardContent, "actions" | "coverHeight"> & {
  key: string;
  disabled?: boolean;
  /** 能放东西进去：相册、文件夹 */
  folder?: boolean;
};

export type CardGridProps = GridProps<CardEntry> & {
  /** 封面多高。null 是纯文字的卡片，没有封面 */
  coverHeight?: number | null;
  /** 一张最窄多少，放得下几张就几张，剩下的宽度平均分 */
  minWidth?: number;
  /** 每一张右上角的操作，一般是带菜单的“更多”：IconButton 用 sm，有封面时用 elevated */
  actions?: (key: string) => ReactNode;
};

const toCard = ({ key, title, folder, disabled }: CardEntry) => ({
  key,
  label: title,
  folder,
  disabled,
});

/**
 * 卡片宫格 CardGrid：照片、模板。直接放在窗口底色上，能按日期分组，标题滚动时吸在顶上。
 * 选中、框选、按键和文件宫格一样。只是几个入口、不用选中的，直接排几张 Card
 */
export function CardGrid({ coverHeight = 112, minWidth = 180, actions, ...props }: CardGridProps) {
  const shape = useMemo(
    // 有封面的：上下各 8、封面、标题 28。纯文字的：上下各 16、标题 24、间隔 4、说明 18
    () => ({
      height: coverHeight === null ? 78 : coverHeight + 44,
      min: minWidth,
      gap: 12,
      bottom: 12,
    }),
    [coverHeight, minWidth],
  );
  return (
    <FilesGrid<CardEntry> {...props} bare role="grid" shape={shape} toItem={toCard}>
      {({ key, title, description, cover, icon, disabled = false }, row) => (
        <CardFace
          key={key}
          {...row.props}
          // 带封面的写在标题右边，改名时让给输入框
          description={row.rename && coverHeight !== null ? undefined : description}
          cover={coverHeight === null ? undefined : (cover ?? null)}
          coverHeight={coverHeight ?? undefined}
          icon={icon}
          actions={disabled ? undefined : actions?.(key)}
          selected={row.picked}
          live={!disabled}
          name={title}
          stop={row.active}
          className={cx(
            focusOuter,
            "in-data-pointer:focus-visible:outline-none",
            row.dropping && itemDrop,
            (row.faded || disabled) && "opacity-50",
          )}
          title={
            row.rename ? (
              <RenameField {...row.rename} />
            ) : (
              <span data-name="" className="truncate">
                {title}
              </span>
            )
          }
        />
      )}
    </FilesGrid>
  );
}
