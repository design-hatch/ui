import type { CSSProperties, ReactNode } from "react";
import { cx, mergeClasses } from "../common/lib.ts";
import { SideScroller } from "../parts/side-scroller.tsx";

export type TableColumn = {
  title: ReactNode;
  /** 数字用 end，表头跟着靠右 */
  align?: "start" | "end";
  /** 占几份宽，默认都是 1。说明这类字多的列写 2 或 3 */
  width?: number;
};

export type TableProps = {
  /** 读屏念的名称，例如“各套餐的用量上限” */
  label: string;
  /** 第一列是每一行的名称，手机上当卡片的标题 */
  columns: readonly TableColumn[];
  /** 一行一项，里面的顺序和 columns 一样。没有内容的格子显示“—”，一行都没有时整个不显示 */
  rows: readonly (readonly ReactNode[])[];
  /** 例如 my-6 */
  className?: string;
  classNames?: {
    /** 平板和桌面上，最上面的一行表头 */
    head?: string;
    /** 每一格：留白、字号、对齐 */
    cell?: string;
  };
};

/** 一份宽最少多少，单位 rem。再窄就横向滚动，不把字挤成一竖条 */
const LEAST = 7.5;

/**
 * 表格 Table：文章里的参数和说明，不带排序和筛选，要操作数据的表格属于管理后台。
 * 手机上一行变成一张卡片，表头写在每一项前面
 */
export function Table({ label, columns, rows, className, classNames }: TableProps) {
  if (columns.length === 0 || rows.length === 0) return null;
  const total = columns.reduce((sum, { width = 1 }) => sum + width, 0);
  return (
    // 手机上换了排法，浏览器可能不再当成表格，所以把 role 写明
    <SideScroller
      label={label}
      className={mergeClasses(
        "rounded-ui-2xl max-ui-tablet:overflow-visible ui-tablet:ground-ui-surface ui-tablet:bg-ui-bg-surface ui-tablet:shadow-ui-sm forced-colors:ui-tablet:border",
        className,
      )}
    >
      <table
        role="table"
        aria-label={label}
        style={{ "--ui-table-least": `${total * LEAST}rem` } as CSSProperties}
        className="w-full border-separate border-spacing-0 text-ui-md max-ui-tablet:block ui-tablet:min-w-(--ui-table-least)"
      >
        <thead role="rowgroup" className="max-ui-tablet:hidden">
          <tr role="row">
            {columns.map(({ title, align, width = 1 }, index) => (
              <th
                key={index}
                role="columnheader"
                scope="col"
                style={{ width: `${(width / total) * 100}%` }}
                className={mergeClasses(
                  "bg-ui-bg-sunken px-5 py-3 align-bottom font-ui-medium text-ui-text-secondary forced-colors:border-b",
                  align === "end" ? "text-end" : "text-start",
                  classNames?.head,
                )}
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          role="rowgroup"
          className="max-ui-tablet:flex max-ui-tablet:flex-col max-ui-tablet:gap-3"
        >
          {rows.map((row, index) => (
            <tr
              key={index}
              role="row"
              className="group/row max-ui-tablet:flex max-ui-tablet:flex-col max-ui-tablet:gap-2 max-ui-tablet:rounded-ui-2xl max-ui-tablet:ground-ui-surface max-ui-tablet:bg-ui-bg-surface max-ui-tablet:p-5 max-ui-tablet:shadow-ui-sm forced-colors:max-ui-tablet:border"
            >
              {columns.map(({ title, align }, at) => {
                const value = isBlank(row[at]) ? "—" : row[at];
                return at === 0 ? (
                  <th
                    key={at}
                    role="rowheader"
                    scope="row"
                    className={mergeClasses(
                      narrow,
                      "wrap-anywhere text-ui-text-primary max-ui-tablet:text-ui-lg max-ui-tablet:font-ui-semibold ui-tablet:font-ui-medium",
                      cell,
                      align === "end" ? "text-start ui-tablet:text-end" : "text-start",
                      classNames?.cell,
                    )}
                  >
                    {value}
                  </th>
                ) : (
                  <td
                    key={at}
                    role="cell"
                    className={mergeClasses(
                      "text-ui-text-primary max-ui-tablet:flex max-ui-tablet:justify-between max-ui-tablet:gap-4 max-ui-tablet:font-ui-medium",
                      cell,
                      align === "end" ? "ui-tablet:text-end" : "ui-tablet:text-start",
                      classNames?.cell,
                    )}
                  >
                    <span className="max-w-1/2 shrink-0 font-ui-regular text-ui-text-secondary ui-tablet:hidden">
                      {title}
                    </span>
                    <div
                      className={cx(
                        // 直接放进来的图标、转圈也跟着文字靠右
                        "min-w-0 wrap-anywhere max-ui-tablet:text-end [&>svg]:inline-block [&>svg]:align-middle",
                        narrow,
                      )}
                    >
                      {value}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </SideScroller>
  );
}

const cell =
  "border-ui-border-subtle ui-tablet:px-5 ui-tablet:py-4 ui-tablet:align-top ui-tablet:group-not-first/row:border-t";

/** 手机上格子里的代码块换行，别的放不下的在格子里滚，不撑开页面。四周多留 4，放得下焦点描边 */
const narrow =
  "max-ui-tablet:-m-1 max-ui-tablet:overflow-x-auto max-ui-tablet:overflow-y-hidden max-ui-tablet:overscroll-x-contain max-ui-tablet:p-1 max-ui-tablet:[&_pre]:text-start max-ui-tablet:[&_pre]:whitespace-pre-wrap";

const isBlank = (value: ReactNode) =>
  value === undefined || value === null || typeof value === "boolean" || value === "";
