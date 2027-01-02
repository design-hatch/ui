"use client";

import { type ComponentProps, type ReactNode, useId } from "react";
import { ActionTarget, stretched, type Target } from "../common/action-target.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import { Disabled, useDisabled } from "../parts/disabled.ts";

type BoxProps = Omit<
  ComponentProps<"section">,
  "title" | "onClick" | "className" | "children" | "placeholder"
>;

/** 剩下的属性写在最外层，例如拖动要的 ref、style 和事件 */
export type CardProps = BoxProps &
  Target & {
    /** 右侧有锚点 Anchor 时写，跳过来用。焦点会放在整张卡上 */
    id?: string;
    /** 最上面，铺到卡片的三条边，被圆角裁切，例如一张图。高度由放进来的自己定 */
    header?: ReactNode;
    /** 不传就没有标题行 */
    title?: ReactNode;
    /** 标题是第几级，默认 2。一列里的每一张，写 3 */
    level?: 2 | 3 | 4;
    /** 标题后面的标签、状态 */
    badge?: ReactNode;
    /** 标题后面的小字 */
    description?: ReactNode;
    /**
     * 标题行右边：<Button variant="ghost" size="sm">查看全部</Button>，或者 sm 的图标按钮。
     * 没有标题时浮在卡片的右上角
     */
    actions?: ReactNode;
    /** 操作平时收着，鼠标或键盘停到卡片里才出现；触屏没有悬停，一直露着 */
    actionsOnHover?: boolean;
    /** 底部靠右的按钮，例如设置页里单独保存这一块 */
    footer?: ReactNode;
    /** 描一圈选中的边。点了是选中的，没选中时也要传 false，读屏才知道它能选 */
    selected?: boolean;
    /** 点整张就是选中。选不选由里面的勾选管、点开是别的事时传 false，读屏就不念“已按下” */
    selectOnClick?: boolean;
    /** 整张不能点，标题变淡，里面的按钮、开关这些都跟着禁用 */
    disabled?: boolean;
    /** 正跟着鼠标走的那一张：抬起来，加影子。怎么拖由页面接 */
    dragging?: boolean;
    /** 拖动时留在原位的那一张：只剩虚线框，大小不变 */
    placeholder?: boolean;
    children?: ReactNode;
    className?: string;
    classNames?: {
      /** 标题那一行：高度和左右留白 */
      heading?: string;
      title?: string;
      /** 放内容的那一块。去掉留白就能放铺到边的表格 */
      content?: string;
      actions?: string;
      footer?: string;
    };
  };

/** 按钮里的字外面管不到：标题省略成一行还是几行，按钮照着做 */
const fit =
  "max-w-full [display:inherit] [overflow:inherit] [text-overflow:inherit] [-webkit-box-orient:inherit] [-webkit-line-clamp:inherit]";

const onHover =
  "opacity-0 transition-opacity duration-ui-fast group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100";

/** 拖动时留在原位的：里面看不见，只剩虚线框 */
const ghost =
  "bg-ui-brand-subtle outline-1 -outline-offset-1 outline-ui-border-selected outline-dashed *:opacity-0";

/**
 * 卡片 Card：给页面分区，也当能点的一张。白底描一圈细线，不加影子；卡片里不再套卡片。
 * 传了 href 或 onClick 时整张能点，读屏念标题；没有标题时念内容，内容里就不能再放按钮。
 * actions、footer 里的按钮各点各的，header 里的要写 relative z-1
 */
export function Card({
  id,
  header,
  title,
  level = 2,
  badge,
  description,
  actions,
  actionsOnHover = false,
  footer,
  selected,
  selectOnClick = true,
  disabled: own,
  dragging = false,
  placeholder = false,
  children,
  className,
  classNames,
  href,
  download,
  onClick,
  ...rest
}: CardProps) {
  const disabled = useDisabled(own);
  const titleId = useId();
  const titled = title !== undefined;
  const Title = `h${level}` as const;
  const live = !disabled && (href !== undefined || !!onClick);
  const main = (content: ReactNode, look?: string) =>
    live ? (
      <ActionTarget
        href={href}
        download={download}
        onClick={onClick}
        pressed={selectOnClick ? selected : undefined}
        className={cx(stretched, "after:rounded-ui-md", look)}
      >
        {content}
      </ActionTarget>
    ) : (
      <div className={look}>{content}</div>
    );
  const content = mergeClasses(
    "flex min-w-0 flex-1 flex-col gap-4 px-5 pb-5",
    !titled && "pt-5",
    classNames?.content,
  );
  return (
    <section
      {...rest}
      id={id}
      aria-labelledby={titled ? titleId : undefined}
      aria-disabled={disabled || undefined}
      className={mergeClasses(
        "group/card relative isolate flex min-w-0 flex-col rounded-ui-md",
        placeholder
          ? ghost
          : cx(
              "bg-ui-bg-surface ground-ui-surface outline-none",
              // 描边盖在最上面，不然会被 header 里的图挡住
              "after:pointer-events-none after:absolute after:inset-0 after:z-1 after:rounded-[inherit] after:transition-[box-shadow] after:duration-ui-fast",
              selected
                ? "after:inset-ring-2 after:inset-ring-ui-border-selected forced-colors:after:border-2"
                : cx(
                    "after:inset-ring after:inset-ring-ui-border-default forced-colors:after:border",
                    live && !dragging && "hover:after:inset-ring-ui-border-strong",
                  ),
              dragging && "z-10 rotate-2 cursor-grabbing shadow-ui-lg",
            ),
        className,
      )}
    >
      <Disabled value={disabled}>
        {header && <div className="overflow-hidden rounded-t-[inherit]">{header}</div>}
        {titled && (
          <div
            className={mergeClasses(
              "flex min-h-14 shrink-0 items-center gap-2 pr-4 pl-5",
              classNames?.heading,
            )}
          >
            <Title
              id={titleId}
              className={mergeClasses(
                "min-w-0 truncate text-ui-lg font-ui-semibold text-ui-text-primary outline-none",
                disabled && "text-ui-text-disabled",
                classNames?.title,
              )}
            >
              {live ? main(title, fit) : title}
            </Title>
            {badge}
            {description && (
              <span className="min-w-0 truncate text-ui-sm text-ui-text-secondary">
                {description}
              </span>
            )}
            {actions && (
              <div
                className={mergeClasses(
                  "relative z-1 ml-auto flex shrink-0 items-center gap-2",
                  actionsOnHover && onHover,
                  classNames?.actions,
                )}
              >
                {actions}
              </div>
            )}
          </div>
        )}
        {children !== undefined &&
          (titled ? <div className={content}>{children}</div> : main(children, content))}
        {footer && (
          <div
            className={mergeClasses(
              "relative mx-px flex min-h-14 shrink-0 items-center justify-end gap-2 border-t border-ui-border-subtle px-5",
              live && "z-1",
              classNames?.footer,
            )}
          >
            {footer}
          </div>
        )}
        {!titled && actions && (
          <div
            className={mergeClasses(
              "absolute top-3 right-3 z-1 flex gap-2",
              actionsOnHover && onHover,
              classNames?.actions,
            )}
          >
            {actions}
          </div>
        )}
      </Disabled>
    </section>
  );
}
