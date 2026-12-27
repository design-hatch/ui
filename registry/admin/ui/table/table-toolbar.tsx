import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";

export type TableToolbarProps = {
  /** 左边找数据：搜索框、常用筛选，最多露出 3 个，其余收进“更多筛选”，并写出已用几个 */
  children: ReactNode;
  /** 右边管表格：刷新、行高、列设置 */
  actions?: ReactNode;
  /** 放在留白页面里，表格带线框时传 true：不占一条带，也没有下面的线 */
  framed?: boolean;
};

/** 表格工具栏 TableToolbar：列表页里占一条工具带，上下留 8，左右留 24，放不下时换行 */
export function TableToolbar({ children, actions, framed = false }: TableToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="查找和表格设置"
      className={cx(
        "flex shrink-0 items-start gap-2",
        !framed && "border-b border-ui-border-default px-6 pt-2 pb-[7px]",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{children}</div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
