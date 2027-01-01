"use client";

import { Inbox } from "lucide-react";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useState,
} from "react";
import { PageState } from "../feedback/page-state.tsx";
import { cx } from "./lib.ts";
import { Skeleton } from "../feedback/skeleton.tsx";

// 图表共用的部分。
// 每张图对读屏来说是一张图，念 label，数值在后面看不见的表格里；用键盘时整张图停一次 Tab，方向键移到各处

/** 图表颜色的编号，对应设计里的 chart-1 到 chart-8 */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const COLORS = [
  "var(--color-ui-chart-1)",
  "var(--color-ui-chart-2)",
  "var(--color-ui-chart-3)",
  "var(--color-ui-chart-4)",
  "var(--color-ui-chart-5)",
  "var(--color-ui-chart-6)",
  "var(--color-ui-chart-7)",
  "var(--color-ui-chart-8)",
];
/** “其他”用的灰。超过 8 个也用它，不从头再来一遍，免得两个系列同色 */
export const OTHER_COLOR = "var(--color-ui-control-off)";
export const FIRST_COLOR = "var(--color-ui-chart-1)";

export type ChartSeries = {
  /** 数据里的键 */
  key: string;
  /** 图例和提示框里的名字 */
  name: string;
  /** 默认按顺序取，跳过别的系列传过的。只在同一个系列要在几张图里保持同色时才传 */
  color?: ChartColor;
};

/** 每个系列的颜色，按在 series 里的位置取。隐藏几个以后，其余的颜色不变 */
export function seriesColors(series: readonly ChartSeries[]): string[] {
  const taken = new Set(series.map(({ color }) => color && COLORS[color - 1]));
  const free = COLORS.filter((color) => !taken.has(color)).values();
  return series.map(({ color }) =>
    color ? (COLORS[color - 1] ?? OTHER_COLOR) : (free.next().value ?? OTHER_COLOR),
  );
}

/** 色块 */
export const Swatch = ({ color }: { color?: string }) => (
  <span
    aria-hidden
    className="size-2.5 shrink-0 rounded-ui-xs forced-colors:forced-color-adjust-none"
    style={{ backgroundColor: color }}
  />
);

/** 每种图表都有的参数 */
export type ChartBaseProps = {
  /** 读屏念的名称，写清是什么，例如“近 12 个月的访问量” */
  label: string;
  /** 提示框、图上和数据表里的数值怎么写，默认 9,860 */
  formatValue?: (value: number) => string;
  /** 第一次加载时传 true，换成骨架屏。之后更新数据不用传，图会直接换 */
  loading?: boolean;
  /** 没有数据时显示什么，默认写“还没有数据”。加载失败时传 size 是 sm 的 PageState，带上重试 */
  empty?: ReactNode;
  /** 图的高度 */
  height?: number;
  className?: string;
};

export type ChartFrameProps = Pick<ChartBaseProps, "label" | "loading" | "empty" | "className"> & {
  isEmpty: boolean;
  height: number;
  /** 内容多时跟着长高 */
  grow?: boolean;
  /** 和内容一样形状的骨架，默认是一排柱子 */
  skeleton?: ReactNode;
  /** 看不见的数据表 */
  table?: ReactNode;
  children: ReactNode;
};

/** 图表的外框：加载中、没有数据、有数据三种样子，高度都一样，换的时候不会跳 */
export function ChartFrame({
  label,
  loading = false,
  isEmpty,
  empty,
  height,
  grow = false,
  skeleton,
  table,
  className,
  children,
}: ChartFrameProps) {
  return (
    <div
      // relative：不然看不见的数据表会把页面撑高
      className={cx("relative w-full min-w-0", className)}
      style={grow ? { minHeight: height } : { height }}
    >
      {loading ? (
        <div className="flex flex-col justify-end overflow-hidden" style={{ height }}>
          {skeleton ?? <Skeleton type="chart" label={`正在加载${label}`} />}
        </div>
      ) : isEmpty ? (
        <div className="flex flex-col items-center justify-center" style={{ minHeight: height }}>
          {empty ?? (
            <PageState
              size="sm"
              icon={Inbox}
              title="还没有数据"
              description="有了数据会显示在这里。"
            />
          )}
        </div>
      ) : (
        <>
          {children}
          {table}
        </>
      )}
    </div>
  );
}

export type ChartTableProps = {
  label: string;
  /** 第一列是名称 */
  columns: readonly string[];
  rows: readonly (readonly string[])[];
};

/** 给读屏的数据表，看不见 */
export const ChartTable = ({ label, columns, rows }: ChartTableProps) => (
  // 表格不听 1 像素的宽高，要在外面套一层才藏得住
  <div className="sr-only">
    <table>
      <caption>{`${label}的数据`}</caption>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={index} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells], index) => (
          <tr key={index}>
            <th scope="row">{name}</th>
            {cells.map((cell, column) => (
              <td key={column}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** 没有数值的地方写什么 */
export const NONE = "—";

/** 用鼠标点图不抢焦点：抢了以后，鼠标移开提示框还留在键盘停着的地方 */
export const keepFocusAway = (event: MouseEvent) => event.preventDefault();

/** 整张图的焦点描边，圆角另外写 */
export const plotFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-border-focus";

/**
 * 用 HTML 画的图：鼠标停在哪一块、键盘移到哪一块，都是同一个 active。
 * rows 行、columns 列，左右换列，上下换行；只有一列或一行时，四个方向都是前一个、后一个。
 * plot 写在图的外框上，外框是 role="img"。每一块写 data-mark={第几个}，mark 就是现在这一块
 */
export function useActiveMark(rows: number, columns = 1) {
  const count = rows * columns;
  const [active, setActive] = useState<number | null>(null);
  const [box, setBox] = useState<HTMLElement | null>(null);
  const ref = useCallback((element: HTMLElement | null) => {
    setBox(element);
    // 图换成了加载中或没有数据，收不到鼠标离开；不清掉，数据回来时提示框会自己冒出来
    if (!element) setActive(null);
  }, []);
  const line = rows === 1 || columns === 1;
  // 数据变少以后，原来停着的可能没有了
  const current = active !== null && active < count ? active : null;
  const mark = current === null ? null : (box?.querySelector(`[data-mark="${current}"]`) ?? null);
  // 用键盘移到看不见的地方时滚过去。鼠标停在上面的已经看得见，不要动
  useLayoutEffect(() => {
    if (mark && box === document.activeElement)
      mark.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [mark, box]);
  const move = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape" && current !== null) {
      // 先收起提示框，再按一次才轮到外面的弹层
      event.stopPropagation();
      setActive(null);
    }
    const now = current ?? 0;
    const column = now % columns;
    const next = {
      ArrowRight: line || column < columns - 1 ? now + 1 : now,
      ArrowLeft: line || column > 0 ? now - 1 : now,
      ArrowDown: line ? now + 1 : now + columns,
      ArrowUp: line ? now - 1 : now - columns,
      Home: line ? 0 : now - column,
      End: line ? count - 1 : now - column + columns - 1,
    }[event.key];
    if (next === undefined) return;
    // 不让页面跟着滚
    event.preventDefault();
    if (current === null) setActive(0);
    else if (next >= 0 && next < count) setActive(next);
  };
  return {
    active: current,
    setActive,
    box,
    mark,
    plot: {
      ref,
      tabIndex: 0,
      onMouseDown: keepFocusAway,
      onFocus: () => setActive((now) => now ?? 0),
      onBlur: () => setActive(null),
      onKeyDown: move,
      onPointerLeave: () => setActive(null),
    },
  };
}
