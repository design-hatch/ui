"use client";

import { type ComponentProps, createContext, type ReactNode, use } from "react";
import { ActionTarget, stretched, type Target } from "../common/action-target.tsx";
import { cx, focusOuter, mergeClasses } from "../common/lib.ts";
import { showWhole } from "../parts/show-whole.ts";
import { GridRowContext } from "../parts/grid-row.ts";
import { itemActions, itemDrop } from "../parts/item-look.ts";
import { RenameField } from "../common/rename-field.tsx";

export type CardClassNames = {
  header?: string;
  /** 放内容的那一块：四周的留白、几样之间的间隔。去掉留白写 p-0 */
  content?: string;
  footer?: string;
};

export type CardProps = Target &
  Omit<ComponentProps<"div">, "title" | "onClick"> & {
    /** 上边，例如一张封面，离卡片的边 8。有它时下面的留白跟着收紧 */
    header?: ReactNode;
    /** 从上往下排，间隔 4。整张能点时，名称要用 CardTitle */
    children: ReactNode;
    /** 最下面的一行 */
    footer?: ReactNode;
    /** 右上角的操作，用 size="sm" 的 IconButton，压在封面上的再传 variant="subtle"。鼠标移上去、键盘停到这一张时出现 */
    actions?: ReactNode;
    /** 在 Grid 里不用传，由它的 selected 和 items 决定 */
    selected?: boolean;
    disabled?: boolean;
    /** 换成有含义的标签：一屏的主要内容写 main，有名字的一块写 section。能点的、放在 Grid 里的不换 */
    as?: "div" | "main" | "section" | "aside" | "article";
    classNames?: CardClassNames;
  };

type Face = {
  target?: Target;
  selected: boolean;
  /** 上边有封面 */
  cover: boolean;
  /** 右上角有操作，没有封面时名称要给它让出位置 */
  room: boolean;
};

const FaceContext = createContext<Face>({ selected: false, cover: false, room: false });

/** 平时收着，鼠标或键盘停到卡片里才出现；触屏没有悬停，一直露着 */
const onHover =
  "opacity-0 transition-opacity duration-ui-fast group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100";

/**
 * 卡片 Card：一块白色的圆角面板，直接放在窗口底色上。传了 href 或 onClick 就整张能点；放进 Grid 里能选、能拖、能改名。
 * 都不传时只是一块面板，里面放什么都行
 */
export function Card({
  header,
  children,
  footer,
  actions,
  href,
  onClick,
  selected = false,
  disabled = false,
  as = "div",
  className,
  classNames = {},
  ...rest
}: CardProps) {
  // 几种标签收的属性一样
  const Box = as as "div";
  const row = use(GridRowContext);
  const picked = row?.picked ?? selected;
  const locked = row ? row.props["aria-disabled"] === true : disabled;
  const linked = !row && !locked && (href !== undefined || onClick !== undefined);
  const live = linked || (!!row && !locked);
  const cover = header !== undefined;
  const face: Face = {
    target: linked ? { href, onClick } : undefined,
    selected: picked,
    cover,
    room: !cover && actions !== undefined,
  };
  return (
    <Box
      aria-disabled={locked || undefined}
      {...rest}
      {...row?.props}
      className={mergeClasses(
        "relative flex min-w-0 flex-col rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm",
        // 自己有悬停才出现的操作时才写：面板里放着列表、别的卡片的，不能一停上来就全露出来
        row ? "group/item" : actions !== undefined && "group/card",
        // 能点的不用 outline：用鼠标点的那一张会把它去掉
        row || live ? "select-none forced-colors:border" : "forced-colors:outline",
        live && "transition-shadow duration-ui-fast hover:shadow-ui-md",
        picked &&
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border-2 before:border-ui-border-selected in-data-window-inactive:before:border-ui-border-strong",
        row && cx(focusOuter, "in-data-pointer:focus-visible:outline-none"),
        row?.dropping && itemDrop,
        (row?.faded || locked) && "opacity-50",
        className,
      )}
    >
      {/* 宫格里外面一层是一行，内容都在这一格里 */}
      <div
        role={row?.props.role === "row" ? "gridcell" : undefined}
        className="flex min-h-0 min-w-0 flex-1 flex-col"
      >
        {cover && (
          // 宫格里一格的高度是定好的，剩下的都给封面
          <div
            className={mergeClasses("flex min-h-0 p-2 pb-0", row && "flex-1", classNames.header)}
          >
            {header}
          </div>
        )}
        <FaceContext value={face}>
          <div
            className={mergeClasses(
              "flex min-h-0 min-w-0 flex-col gap-1",
              cover ? "px-3 py-2" : "p-4",
              !(cover && row) && "flex-1",
              classNames.content,
            )}
          >
            {children}
            {footer !== undefined && (
              <div
                className={mergeClasses(
                  "mt-auto flex min-h-6 items-center gap-2 pt-1",
                  classNames.footer,
                )}
              >
                {footer}
              </div>
            )}
          </div>
        </FaceContext>
        {actions !== undefined && !locked && (
          <div
            data-collection-off={row ? "" : undefined}
            className={cx(
              "absolute top-4 right-4 z-1 flex",
              cover && "ground-ui-image",
              row ? itemActions(row.active) : onHover,
            )}
          >
            {actions}
          </div>
        )}
      </div>
    </Box>
  );
}

export type CardTitleProps = {
  /** 左边的图标，写 size={16}，默认是品牌色 */
  leading?: ReactNode;
  /** 只有一行，放不下就截断，鼠标停上去写全名 */
  children: ReactNode;
  /** 右边的小字，例如“昨天更新”。改名时让给输入框 */
  trailing?: ReactNode;
  className?: string;
};

/** 卡片的名称。整张能点时，链接就是它；在 Grid 里正在改名时换成输入框 */
export function CardTitle({ leading, children, trailing, className }: CardTitleProps) {
  const row = use(GridRowContext);
  const { target, selected, cover, room } = use(FaceContext);
  return (
    <div className={cx("flex items-center gap-2", cover ? "min-h-5" : "min-h-6", room && "pr-8")}>
      {leading && <span className="flex shrink-0 text-ui-brand-text">{leading}</span>}
      <span
        onPointerEnter={typeof children === "string" ? showWhole(children) : undefined}
        className={mergeClasses(
          "flex min-w-0 flex-1 text-ui-sm font-ui-semibold text-ui-text-primary",
          className,
        )}
      >
        {row?.rename ? (
          <RenameField {...row.rename} />
        ) : target ? (
          <ActionTarget
            {...target}
            pressed={target.href === undefined && selected ? true : undefined}
            className={cx(
              "block max-w-full truncate",
              stretched,
              "after:rounded-ui-xl focus-visible:after:outline-offset-2",
            )}
          >
            {children}
          </ActionTarget>
        ) : (
          <span data-name="" className="truncate">
            {children}
          </span>
        )}
      </span>
      {trailing && !row?.rename && (
        <span className="max-w-1/2 shrink-0 truncate text-ui-xs text-ui-text-secondary">
          {trailing}
        </span>
      )}
    </div>
  );
}

export type CardDescriptionProps = {
  /** 传文字时，截断了鼠标停上去写全文 */
  children: ReactNode;
  className?: string;
};

/** 名称下面的小字，只有一行，放不下就截断 */
export function CardDescription({ children, className }: CardDescriptionProps) {
  return (
    <span
      title={typeof children === "string" ? children : undefined}
      className={mergeClasses("truncate text-ui-xs text-ui-text-secondary", className)}
    >
      {children}
    </span>
  );
}
