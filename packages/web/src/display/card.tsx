"use client";

import { createContext, type ReactNode, use } from "react";
import { ActionTarget, stretched, type Target } from "../common/action-target.tsx";
import { cx, mergeClasses } from "../common/lib.ts";

export type CardClassNames = {
  /** 上边那一块：高度、圆角。左图右文时写宽度 */
  header?: string;
  /** 放内容的那一块：四周的留白、几样之间的间隔 */
  content?: string;
  /** 最下面的一行：间隔、字号 */
  footer?: string;
};

/** 写了 href 或 onClick 就整张能点，标题要用 CardTitle，链接就放在它上面 */
export type CardProps = Target & {
  /** 用哪种标签，例如一篇文章用 article、有标题的一块用 section。样子不变 */
  as?: "div" | "article" | "section";
  /** 上边的一块，四周留 8、自己有圆角，例如一张图。高度由放进来的自己定 */
  header?: ReactNode;
  /** 主体，从上往下排，间隔 16 */
  children: ReactNode;
  /** 最下面的一行，从左往右排。同一排的卡片一样高时贴着底边。放了几样、窄的地方挤不下时，写 classNames={{ footer: "flex-wrap" }} */
  footer?: ReactNode;
  /** 最下面一行靠右的操作，例如一个 sm 的 IconButton。整张能点时浮在上面，单独操作 */
  actions?: ReactNode;
  /** 选中、推荐的那一张：描一圈边，影子深一档。点一下选中的，没选中的写 false，读屏才会念是不是选中了 */
  selected?: boolean;
  /** 改最外层，例如 w-full、rounded-ui-2xl */
  className?: string;
  /** 按部位加类名，改局部的样子 */
  classNames?: CardClassNames;
};

type Face = { target: Target; pressed?: boolean };

const FaceContext = createContext<Face | undefined>(undefined);

/**
 * 卡片 Card：一块白色的圆角面板，里面的输入框、次要按钮会换成白底上的样子。
 * 整张能点时不是套在链接里：读屏只念标题，按 Tab 只停一次。
 * 里面另外的按钮放进 actions，放在别处的写在标题后面，加 relative z-1
 */
export function Card({
  as: Box = "div",
  header,
  children,
  footer,
  actions,
  href,
  external,
  onClick,
  selected,
  className,
  classNames,
}: CardProps) {
  const bottom = Boolean(footer || actions);
  const live = href !== undefined || onClick !== undefined;
  return (
    <FaceContext
      value={
        live
          ? {
              target: { href, external, onClick },
              pressed: href === undefined ? selected : undefined,
            }
          : undefined
      }
    >
      <Box
        className={mergeClasses(
          "relative isolate flex min-w-0 flex-col rounded-ui-3xl ground-ui-surface bg-ui-bg-surface shadow-ui-sm forced-colors:border",
          // 能点的才写：面板里放着能点的卡片时，不能一停上来就全亮
          live && "group/card transition-shadow duration-ui-fast hover:shadow-ui-md",
          selected &&
            "shadow-ui-md inset-ring-2 inset-ring-ui-border-selected forced-colors:outline-2 forced-colors:-outline-offset-2",
          className,
        )}
      >
        {header && (
          <div
            className={mergeClasses(
              "isolate m-2 mb-0 shrink-0 overflow-hidden rounded-ui-2xl",
              classNames?.header,
            )}
          >
            {header}
          </div>
        )}
        <div
          className={mergeClasses(
            "flex min-w-0 flex-1 flex-col gap-4 px-6 pb-6",
            header ? "pt-5" : "pt-6",
            classNames?.content,
          )}
        >
          {children}
          {bottom && (
            <div className={mergeClasses("mt-auto flex items-center gap-2", classNames?.footer)}>
              {footer}
              {actions && (
                <div className="relative z-1 ml-auto flex shrink-0 items-center gap-2">
                  {actions}
                </div>
              )}
            </div>
          )}
        </div>
      </Box>
    </FaceContext>
  );
}

export type CardTitleProps = {
  children: ReactNode;
  /** 第几级标题，按页面的层级传，样子不变 */
  level?: 2 | 3 | 4;
  /** 改字号、最多几行，例如 line-clamp-2 */
  className?: string;
};

/** 卡片的标题。整张能点时，链接或者按钮就是它，铺满整张，悬停时变成品牌色 */
export function CardTitle({ children, level = 3, className }: CardTitleProps) {
  const face = use(FaceContext);
  const Title = `h${level}` as const;
  return (
    <Title
      className={mergeClasses(
        "text-ui-2xl leading-ui-snug font-ui-bold wrap-anywhere text-ui-text-primary transition-colors duration-ui-fast group-hover/card:text-ui-brand-text",
        className,
      )}
    >
      {face ? (
        <ActionTarget
          {...face.target}
          pressed={face.pressed}
          // 盖在最上面：头像这些带定位的内容也点得到
          className={cx(stretched, "after:z-1 after:rounded-ui-3xl")}
        >
          {children}
        </ActionTarget>
      ) : (
        children
      )}
    </Title>
  );
}
