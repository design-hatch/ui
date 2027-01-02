"use client";

import { Check, Minus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { FoundPanel } from "../parts/found-panel.tsx";
import { cx, mergeClasses } from "../common/lib.ts";
import { SegmentedControl } from "../form/segmented-control.tsx";
import { SideScroller } from "../parts/side-scroller.tsx";

export type CompareColumn = {
  /** 这一列的代号，rows 里用它对应 */
  value: string;
  /** 列的标题。手机上写在分段控件里，四列时每个最多三个字，再长会被省略 */
  title: ReactNode;
  /** 标题下面的一行，例如价格 */
  description?: ReactNode;
  /** 再下面的一行，放一个 md 的按钮。只在平板和桌面上显示 */
  action?: ReactNode;
  /** 突出的一列，用浅底标出来，手机上先看它。最多一列 */
  highlighted?: boolean;
};

export type CompareGroup = {
  /** 这一组的主题，例如“用量” */
  title?: ReactNode;
  rows: readonly {
    title: ReactNode;
    /** 按列的 value 写。true 打勾，false 是横线；能写数量就不要只打勾，例如“50 人” */
    values: Readonly<Record<string, ReactNode>>;
  }[];
};

export type CompareTableProps = {
  /** 读屏念的名称，例如“三个方案逐项对比” */
  label: string;
  /** 两到四列 */
  columns: readonly CompareColumn[];
  groups: readonly CompareGroup[];
  className?: string;
  classNames?: {
    /** 平板和桌面上，每一列最上面的标题 */
    head?: string;
    /** 每一格，写高度、留白。手机上的也是 */
    cell?: string;
  };
};

/**
 * 对比表 CompareTable：几样东西逐项对比，例如几个方案、几个版本。平板和桌面是完整的表格，
 * 手机上一次看一列，用分段控件切换；没显示的几列也在页面里，页内查找找到时会自动切过去
 */
export function CompareTable({ groups, ...table }: CompareTableProps) {
  const filled = groups.filter(({ rows }) => rows.length > 0);
  // 没有要比的，不留一张空卡片
  if (table.columns.length === 0 || filled.length === 0) return null;
  return (
    <>
      <FullTable {...table} groups={filled} />
      <OneByOne {...table} groups={filled} />
    </>
  );
}

const line = "border-t border-ui-border-subtle";
/** 不画线的也留着那 1，文字才和旁边的对齐 */
const noLine = "border-t border-transparent";
/** 直接放进来的图标、转圈也跟着文字居中、靠右，不然都停在最左边 */
const icons = "[&>svg]:inline-block [&>svg]:align-middle";
/** 突出的那一列，里面叠着的头像、带徽标的按钮外圈跟着换。高对比度下没有底色，两边画线框起来 */
const raised =
  "bg-ui-brand-subtle [--ui-ground:var(--color-ui-brand-subtle)] forced-colors:border-x";

function FullTable({ label, columns, groups, className, classNames }: CompareTableProps) {
  const descriptions = columns.some(({ description }) => description);
  const actions = columns.some(({ action }) => action);
  const lastRow = groups.at(-1)?.rows.at(-1);
  return (
    <div
      className={mergeClasses(
        "w-full rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-8 shadow-ui-sm forced-colors:border",
        className,
        "max-ui-tablet:hidden",
      )}
    >
      {/* 每一列都留了最小的宽度，列多、按钮的字长时放不下，在里面横向滑动。多出来的 1 给按钮的焦点描边 */}
      <SideScroller label={label} className="-m-1 rounded-ui-md p-1">
        <table className="w-full border-separate border-spacing-0 text-ui-lg wrap-anywhere text-ui-text-primary">
          <caption className="sr-only">{label}</caption>
          <colgroup>
            {[undefined, ...columns].map((column) => (
              <col key={column?.value ?? ""} style={{ width: `${100 / (columns.length + 1)}%` }} />
            ))}
          </colgroup>
          <thead>
            {/* 标题、说明、按钮各占一行：读屏走到每一格都会念列的标题，不能连说明和按钮一起念 */}
            <tr>
              <th scope="col" className="min-w-36">
                <span className="sr-only">项目</span>
              </th>
              {columns.map((column) => (
                <th
                  key={column.value}
                  scope="col"
                  className={mergeClasses(
                    "min-w-30 px-4 pt-5 text-ui-xl leading-ui-snug font-ui-bold",
                    !descriptions && !actions && "pb-5",
                    column.highlighted && cx("rounded-t-ui-xl forced-colors:border-t", raised),
                    classNames?.head,
                  )}
                >
                  <ColumnTitle {...column} />
                </th>
              ))}
            </tr>
            {descriptions && (
              <tr>
                <th scope="row">
                  <span className="sr-only">说明</span>
                </th>
                {columns.map(({ value, description, highlighted }) => (
                  <td
                    key={value}
                    className={cx(
                      "px-4 pt-3 text-center align-top text-ui-md text-ui-text-secondary",
                      !actions && "pb-5",
                      highlighted && raised,
                    )}
                  >
                    {description}
                  </td>
                ))}
              </tr>
            )}
            {actions && (
              <tr>
                <th scope="row">
                  <span className="sr-only">操作</span>
                </th>
                {columns.map(({ value, action, highlighted }) => (
                  <td
                    key={value}
                    className={cx("px-4 pt-3 pb-5 text-center", highlighted && raised)}
                  >
                    {action}
                  </td>
                ))}
              </tr>
            )}
          </thead>
          {groups.map(({ title, rows }, index) => (
            <tbody key={index}>
              {title && (
                <tr>
                  <th scope="rowgroup" className={cx("pt-6", groupName)}>
                    {title}
                  </th>
                  {columns.map(({ value, highlighted }) => (
                    <td key={value} className={cx(highlighted && raised)} />
                  ))}
                </tr>
              )}
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th
                    scope="row"
                    className={mergeClasses(
                      "h-14 py-3 pr-4 text-left font-ui-regular",
                      line,
                      classNames?.cell,
                    )}
                  >
                    {row.title}
                  </th>
                  {columns.map(({ value, highlighted }) => (
                    <td
                      key={value}
                      className={mergeClasses(
                        "h-14 px-4 py-3 text-center",
                        icons,
                        highlighted ? cx(noLine, raised) : line,
                        highlighted && row === lastRow && "rounded-b-ui-xl forced-colors:border-b",
                        classNames?.cell,
                      )}
                    >
                      <Value>{row.values[value]}</Value>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </SideScroller>
    </div>
  );
}

function OneByOne({ label, columns, groups, className, classNames }: CompareTableProps) {
  const [wanted, setWanted] = useState<string>();
  // 选的那一列后来没有了，回到突出的
  const current = (
    columns.find(({ value }) => value === wanted) ??
    columns.find(({ highlighted }) => highlighted) ??
    columns[0]
  )?.value;
  return (
    <div className="flex w-full flex-col gap-4 ui-tablet:hidden">
      {columns.length > 1 && (
        <SegmentedControl
          label={label}
          options={columns.map(({ value, title }) => ({ value, label: title }))}
          value={current}
          onValueChange={setWanted}
          fill
        />
      )}
      <div
        className={mergeClasses(
          "relative rounded-ui-3xl ground-ui-surface bg-ui-bg-surface px-5 pt-2 pb-4 shadow-ui-sm forced-colors:border",
          className,
        )}
      >
        {columns.map(({ value, title, highlighted }) => (
          <FoundPanel key={value} hidden={value !== current} onFound={() => setWanted(value)}>
            <table className="w-full table-fixed border-separate border-spacing-0 text-ui-lg wrap-anywhere text-ui-text-primary">
              <caption className="sr-only">
                {label}：
                <ColumnTitle title={title} highlighted={highlighted} />
              </caption>
              {/* 不按字数分宽窄：项目的字很长时，“50 人”这样短的也会被挤成两行 */}
              <colgroup>
                <col className="w-3/5" />
                <col />
              </colgroup>
              {groups.map((group, index) => (
                <tbody key={index}>
                  {group.title && (
                    <tr>
                      <th colSpan={2} scope="rowgroup" className={cx("pt-4", groupName)}>
                        {group.title}
                      </th>
                    </tr>
                  )}
                  {group.rows.map((row, rowIndex) => {
                    // 最上面没有组名时不画线，离卡片的边太近
                    const border = index + rowIndex === 0 && !group.title ? noLine : line;
                    return (
                      <tr key={rowIndex}>
                        <th
                          scope="row"
                          className={mergeClasses(
                            "h-12 py-2.5 pr-4 text-left font-ui-regular",
                            border,
                            classNames?.cell,
                          )}
                        >
                          {row.title}
                        </th>
                        <td
                          className={mergeClasses(
                            "h-12 py-2.5 text-right font-ui-medium",
                            icons,
                            border,
                            classNames?.cell,
                          )}
                        >
                          <Value>{row.values[value]}</Value>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              ))}
            </table>
          </FoundPanel>
        ))}
      </div>
    </div>
  );
}

const groupName = "pb-2 text-left text-ui-md font-ui-semibold text-ui-text-tertiary";

/** 突出的一列只有浅底，读屏听不出来，补一句 */
const ColumnTitle = ({ title, highlighted }: Pick<CompareColumn, "title" | "highlighted">) => (
  <>
    {title}
    {highlighted && <span className="sr-only">（推荐）</span>}
  </>
);

/** 对比单元格。图标旁边都有给读屏的字；没写的留空，不当成“不包含” */
function Value({ children }: { children: ReactNode }) {
  if (children === true || children === false) {
    const Icon = children ? Check : Minus;
    return (
      <>
        <Icon size={20} className={children ? "text-ui-brand-text" : "text-ui-text-tertiary"} />
        <span className="sr-only">{children ? "包含" : "不包含"}</span>
      </>
    );
  }
  if (children === undefined || children === null || children === "")
    return <span className="sr-only">没有说明</span>;
  return children;
}
