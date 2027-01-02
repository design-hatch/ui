"use client";

import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Button } from "../basic/button.tsx";
import { focusInner, mergeClasses } from "../common/lib.ts";
import { useDisabled } from "../parts/disabled.ts";
import { SelectField } from "../form/select-field.tsx";
import { TextField } from "../form/text-field.tsx";

type Paged = { /** 从 1 开始 */ page: number; onPageChange: (page: number) => void };

export type PaginationProps =
  | (Paged & {
      type?: "full";
      /** 一共多少条 */
      total: number;
      /** 总数的单位，默认“条”。核对导入的文件时写“行” */
      unit?: string;
      /** 页数多时，输入页码的框前面 */
      jumpLabel?: string;
      pageSize: number;
      /** 传了才能改每页条数。改完一般回到第 1 页 */
      onPageSizeChange?: (pageSize: number) => void;
      pageSizes?: readonly number[];
      /** 每页条数的选项怎么写，默认“50 条/页” */
      pageSizeText?: (size: number) => string;
    })
  | (Paged & { /** 地方小时用，只写“2 / 65” */ type: "simple"; pageCount: number })
  | {
      /** 数据量很大、算不出总数时用。没有上一页或下一页时不传 */
      type: "cursor";
      onPrevious?: () => void;
      onNext?: () => void;
      previousLabel?: string;
      nextLabel?: string;
    };

/** 分页 Pagination：固定在表格底部，不随数据行滚动。手机上放不下一排页码，写成“2 / 65” */
export function Pagination(props: PaginationProps) {
  if (props.type === "cursor")
    return (
      <nav aria-label="分页" className="flex justify-end gap-2">
        <Button variant="outline" disabled={!props.onPrevious} onClick={props.onPrevious}>
          {props.previousLabel ?? "上一页"}
        </Button>
        <Button variant="outline" disabled={!props.onNext} onClick={props.onNext}>
          {props.nextLabel ?? "下一页"}
        </Button>
      </nav>
    );
  if (props.type === "simple") {
    const { page, pageCount, onPageChange } = props;
    return (
      <nav aria-label="分页" className="flex items-center gap-1">
        <Step to={page - 1} count={pageCount} onPageChange={onPageChange} />
        <Place page={page} count={pageCount} />
        <Step to={page + 1} count={pageCount} onPageChange={onPageChange} next />
      </nav>
    );
  }
  const {
    page,
    onPageChange,
    total,
    unit = "条",
    jumpLabel = "跳至",
    pageSize,
    onPageSizeChange,
    pageSizes = [20, 50, 100],
    pageSizeText = (size) => `${size} 条/页`,
  } = props;
  const count = Math.max(1, Math.ceil(total / pageSize));
  return (
    <nav aria-label="分页" className="flex w-full flex-wrap items-center gap-x-4 gap-y-2">
      <span className="flex-1 text-ui-sm whitespace-nowrap text-ui-text-secondary">
        共 {total.toLocaleString("en-US")} {unit}
      </span>
      {onPageSizeChange && (
        <SelectField
          aria-label="每页条数"
          options={pageSizes.map((size) => ({ value: String(size), label: pageSizeText(size) }))}
          value={String(pageSize)}
          onValueChange={(size) => onPageSizeChange(Number(size))}
          className="w-28"
        />
      )}
      <div className="flex items-center gap-1">
        <Step to={page - 1} count={count} onPageChange={onPageChange} />
        <Place page={page} count={count} className="md:hidden" />
        {pagesToShow(page, count).map((item, index) =>
          item === undefined ? (
            <span
              key={`gap-${index}`}
              aria-hidden
              className="flex size-(--height-ui-control-sm) items-center justify-center text-ui-text-secondary max-md:hidden"
            >
              <Ellipsis size={16} />
            </span>
          ) : (
            <Cell
              key={item}
              aria-label={`第 ${item} 页`}
              aria-current={item === page ? "page" : undefined}
              selected={item === page}
              onClick={() => onPageChange(item)}
              className="max-md:hidden"
            >
              {item}
            </Cell>
          ),
        )}
        <Step to={page + 1} count={count} onPageChange={onPageChange} next />
      </div>
      {count > MOST && <Jump label={jumpLabel} count={count} onPageChange={onPageChange} />}
    </nav>
  );
}

/** 第几页，一共几页 */
const Place = ({ page, count, className }: { page: number; count: number; className?: string }) => (
  <span className={mergeClasses("font-ui-number text-ui-sm text-ui-text-primary", className)}>
    {page} / {count}
  </span>
);

/** 页数不超过它时全部写出来 */
const MOST = 7;

/** 首尾两页和当前页附近的几页，undefined 是省略号 */
function pagesToShow(page: number, count: number): (number | undefined)[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);
  if (count <= MOST) return range(1, count);
  if (page <= 3) return [...range(1, 4), undefined, count];
  if (page >= count - 2) return [1, undefined, ...range(count - 3, count)];
  return [1, undefined, ...range(page - 1, page + 1), undefined, count];
}

function Cell({
  selected = false,
  disabled: own,
  className,
  ...rest
}: ComponentProps<"button"> & { selected?: boolean }) {
  const disabled = useDisabled(own);
  return (
    <button
      type="button"
      disabled={disabled}
      {...rest}
      className={mergeClasses(
        "flex h-ui-control-sm min-w-(--height-ui-control-sm) items-center justify-center rounded-ui-md px-1 font-ui-number text-ui-md",
        focusInner,
        disabled
          ? "text-ui-text-disabled"
          : selected
            ? "bg-ui-brand-muted font-ui-semibold text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
            : "text-ui-text-primary transition-colors duration-ui-fast hover:bg-ui-bg-hover",
        className,
      )}
    />
  );
}

type StepProps = {
  to: number;
  count: number;
  onPageChange: (page: number) => void;
  next?: boolean;
};

function Step({ to, count, onPageChange, next = false }: StepProps) {
  const Icon = next ? ChevronRight : ChevronLeft;
  return (
    <Cell
      aria-label={next ? "下一页" : "上一页"}
      disabled={to < 1 || to > count}
      onClick={() => onPageChange(to)}
    >
      <Icon size={16} />
    </Cell>
  );
}

/** 输入页码按回车。超出范围时去最近的一页 */
function Jump({
  label,
  count,
  onPageChange,
}: {
  label: string;
  count: number;
  onPageChange: (page: number) => void;
}) {
  const [text, setText] = useState("");
  return (
    <label className="flex items-center gap-2 text-ui-sm whitespace-nowrap text-ui-text-secondary">
      {label}
      <TextField
        inputMode="numeric"
        placeholder="页码"
        value={text}
        onValueChange={(value) => setText(value.replace(/\D/g, ""))}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || !text) return;
          event.preventDefault();
          onPageChange(Math.min(Math.max(Number(text), 1), count));
          setText("");
        }}
        className="w-16"
      />
    </label>
  );
}
