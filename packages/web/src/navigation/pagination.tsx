import { Button as BaseButton } from "@base-ui/react/button";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import type { ReactNode } from "react";
import { cx, focusInner, focusRing, mergeClasses } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { StepLink } from "../parts/step-link.tsx";

/** 换页的两种办法，选一种 */
type Turning =
  | {
      /** 每一页的网址，例如 (page) => `/blog?page=${page}`。能分享、能用浏览器的返回，优先用它 */
      href: (page: number) => string;
      onPageChange?: undefined;
      disabled?: undefined;
    }
  | {
      /** 不换网址，只告诉外面要去第几页 */
      onPageChange: (page: number) => void;
      /** 正在取下一页的内容，先不能点 */
      disabled?: boolean;
      href?: undefined;
    };

export type PaginationProps = Turning & {
  /** 现在是第几页，从 1 开始。多半是从网址里读的，超出范围时算最近的一页，不是数字时算第 1 页 */
  page: number;
  /** 一共多少页。只有一页、一页都没有时什么都不显示 */
  pageCount: number;
  prevLabel?: ReactNode;
  nextLabel?: ReactNode;
  /** 例如 mx-auto */
  className?: string;
  classNames?: {
    /** 每一格，前后两个也是：大小、圆角 */
    item?: string;
  };
};

/** 分页 Pagination：放在文章列表和搜索结果下面。手机上只留前后和当前页码 */
export function Pagination({
  page: wanted,
  pageCount,
  prevLabel = "上一页",
  nextLabel = "下一页",
  className,
  classNames,
  ...turning
}: PaginationProps) {
  const count = Math.ceil(pageCount);
  // 写成“不大于 1”：NaN 也不显示
  if (!(count > 1)) return null;
  const page = Math.min(Math.max(Math.trunc(wanted) || 1, 1), count);
  return (
    <nav
      aria-label="分页"
      className={mergeClasses(
        "flex items-center gap-1 max-ui-tablet:w-full max-ui-tablet:justify-between ui-tablet:w-fit",
        className,
      )}
    >
      <Cell
        {...turning}
        to={page - 1}
        off={page <= 1}
        rel="prev"
        className={cx("px-4", classNames?.item)}
      >
        <ChevronLeft size={20} className="shrink-0" />
        {prevLabel}
      </Cell>
      <ol className="flex items-center gap-1 max-ui-tablet:hidden">
        {pagesToShow(page, count).map((item, index) => (
          <li key={item ?? `gap-${index}`}>
            {item === undefined ? (
              <span className="flex size-10 items-center justify-center text-ui-text-tertiary">
                <Ellipsis aria-hidden size={20} />
              </span>
            ) : (
              <Cell
                {...turning}
                to={item}
                current={item === page}
                label={`第 ${item} 页`}
                className={cx("min-w-10 px-1 font-ui-number", classNames?.item)}
              >
                {item}
              </Cell>
            )}
          </li>
        ))}
      </ol>
      <span className="font-ui-number text-ui-lg font-ui-medium text-ui-text-primary ui-tablet:hidden">
        <span aria-hidden>
          {page} / {count}
        </span>
        <span className="sr-only">
          第 {page} 页，共 {count} 页
        </span>
      </span>
      <Cell
        {...turning}
        to={page + 1}
        off={page >= count}
        rel="next"
        className={cx("px-4", classNames?.item)}
      >
        {nextLabel}
        <ChevronRight size={20} className="shrink-0" />
      </Cell>
    </nav>
  );
}

/** 页数不超过它时全部写出来 */
const MOST = 7;

/** 首尾两页和当前页前后各一页，undefined 是省略号。只差一页时直接写出来，不用省略号 */
function pagesToShow(page: number, count: number): (number | undefined)[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);
  if (count <= MOST) return range(1, count);
  if (page <= 4) return [...range(1, Math.max(4, page + 1)), undefined, count];
  if (page >= count - 3) return [1, undefined, ...range(Math.min(count - 3, page - 1), count)];
  return [1, undefined, ...range(page - 1, page + 1), undefined, count];
}

type CellProps = Turning & {
  to: number;
  current?: boolean;
  /** 上一页、下一页才写：前面或后面没有了 */
  off?: boolean;
  rel?: string;
  /** 读屏念的名称，不传就念里面的字 */
  label?: string;
  className: string;
  children: ReactNode;
};

function Cell({
  to,
  current = false,
  off,
  rel,
  label,
  className,
  children,
  href,
  onPageChange,
  disabled = false,
}: CellProps) {
  const stopped = off === true || (disabled && !current);
  const look = mergeClasses(
    "relative inline-flex h-ui-control-md items-center justify-center gap-1 rounded-ui-full text-ui-lg whitespace-nowrap pointer-coarse:before:absolute pointer-coarse:before:-inset-y-0.5 pointer-coarse:before:inset-x-0",
    current ? "font-ui-semibold" : "font-ui-medium",
    stopped
      ? "text-ui-text-disabled"
      : current
        ? "bg-ui-brand-solid text-ui-brand-on-solid forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
        : "text-ui-text-primary transition-colors duration-ui-fast hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
    // 当前页是实色底，描在里面看不出来
    current ? focusRing : focusInner,
    className,
  );
  const shared = {
    "aria-label": label,
    "aria-current": current ? ("page" as const) : undefined,
    className: look,
  };
  if (href === undefined)
    return (
      <BaseButton
        {...shared}
        disabled={stopped}
        // 用键盘翻到头时，焦点还留在按钮上，不会掉回页面开头
        focusableWhenDisabled
        onClick={() => !disabled && !current && onPageChange(to)}
      >
        {children}
      </BaseButton>
    );
  if (off !== undefined)
    return (
      <StepLink {...shared} off={off} href={href(to)} rel={rel}>
        {children}
      </StepLink>
    );
  return (
    <NavLink {...shared} href={href(to)} rel={rel}>
      {children}
    </NavLink>
  );
}
