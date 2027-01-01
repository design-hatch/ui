import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type TableToolbarProps = {
  /** 左边找数据：搜索框、常用筛选，最多露出 3 个，其余收进“更多筛选”，并写出已用几个 */
  children: ReactNode;
  /** 右边管表格：刷新、行高、列设置 */
  actions?: ReactNode;
  /** full 占一条带，两端留 24、下面有线，和 full 的 Table 一起用；plain 没有，放在留白的页面里用 */
  variant?: "full" | "plain";
  className?: string;
  /** content 是左边放搜索和筛选的那块 */
  classNames?: { content?: string; actions?: string };
};

/** 表格工具栏 TableToolbar：列表页里占一条工具带，上下留 8，左右留 24，放不下时换行 */
export function TableToolbar({
  children,
  actions,
  variant = "full",
  className,
  classNames,
}: TableToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="查找和表格设置"
      className={mergeClasses(
        "flex shrink-0 flex-wrap items-start gap-2",
        variant === "full" && "border-b border-ui-border-default px-6 pt-2 pb-[7px]",
        className,
      )}
    >
      <div
        className={mergeClasses(
          // 左边剩下不到一个搜索框宽时，右边的换到下一行
          "flex min-w-0 flex-1 basis-60 flex-wrap items-center gap-2",
          classNames?.content,
        )}
      >
        {children}
      </div>
      {actions && (
        <div
          className={mergeClasses(
            "flex max-w-full shrink-0 flex-wrap items-center gap-2",
            classNames?.actions,
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
