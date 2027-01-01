import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type CardClassNames = {
  /** 上边那一块：高度、圆角。左图右文时写宽度 */
  header?: string;
  /** 放内容的那一块：四周的留白、几样之间的间隔 */
  content?: string;
  /** 最下面的一行：间隔、字号 */
  footer?: string;
};

export type CardProps = {
  /** 用哪种标签，例如一篇文章用 article、有标题的一块用 section。样子不变 */
  as?: "div" | "article" | "section";
  /** 上边的一块，四周留 8、自己有圆角，例如一张图。高度由放进来的自己定 */
  header?: ReactNode;
  /** 主体，从上往下排，间隔 16 */
  children: ReactNode;
  /** 最下面的一行，从左往右排。同一排的卡片一样高时贴着底边 */
  footer?: ReactNode;
  /** 最下面一行靠右的操作，例如一个 sm 的 IconButton。整张能点时浮在上面，单独操作 */
  actions?: ReactNode;
  /** 选中、推荐的那一张：描一圈边，影子深一档 */
  selected?: boolean;
  /** 改最外层，例如 w-full、rounded-ui-2xl */
  className?: string;
  /** 按部位加类名，改局部的样子 */
  classNames?: CardClassNames;
};

/**
 * 卡片 Card：一块白色的圆角面板，里面的输入框、次要按钮会换成白底上的样子。
 * 整张能点时，在标题上用 ActionTarget 加 stretched，再写 after:rounded-ui-3xl，不把整张套进链接：
 * 读屏只念标题，按 Tab 只停一次
 */
export function Card({
  as: Box = "div",
  header,
  children,
  footer,
  actions,
  selected = false,
  className,
  classNames,
}: CardProps) {
  const bottom = Boolean(footer || actions);
  return (
    <Box
      className={mergeClasses(
        "group/card relative flex min-w-0 flex-col rounded-ui-3xl ground-ui-surface bg-ui-bg-surface shadow-ui-sm forced-colors:border",
        "has-[.stretched]:transition-shadow has-[.stretched]:duration-ui-fast has-[.stretched]:hover:shadow-ui-md",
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
              <div className="relative z-1 ml-auto flex shrink-0 items-center gap-2">{actions}</div>
            )}
          </div>
        )}
      </div>
    </Box>
  );
}
