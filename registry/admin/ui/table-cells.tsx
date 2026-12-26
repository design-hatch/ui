"use client";

import type { ReactElement, ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { Avatar } from "@/components/ui/avatar";
import { cx, focusOuter } from "@/components/ui/lib";

// 表格里常用的几种格子，写在 TableColumn 的 render 里。状态用 StatusDot，标签用 sm 的 Tag，开关用 sm 的 Switch

const Description = ({ children }: { children: ReactNode }) => (
  <span className="block truncate text-ui-xs text-ui-text-secondary">{children}</span>
);

/** 第一列的名称。能点进详情时，render 传路由的链接，例如 <Link to="/items/1" /> */
export function NameCell({
  children,
  description,
  render,
}: {
  children: string;
  description?: ReactNode;
  render?: ReactElement;
}) {
  const name = useRender({
    defaultTagName: "span",
    render,
    props: {
      children,
      title: children,
      className: cx(
        "block w-fit max-w-full truncate font-medium",
        render &&
          cx(
            "rounded-ui-xs transition-colors duration-ui-fast hover:text-ui-brand-text",
            focusOuter,
          ),
      ),
    },
  });
  return (
    <>
      {name}
      {description && <Description>{description}</Description>}
    </>
  );
}

/** 数字：格式由页面定好再传，例如 12,800.00。列要写 align: "right" */
export const NumberCell = ({ children }: { children: string }) => (
  <span className="truncate font-ui-number tabular-nums">{children}</span>
);

/** 时间：写成 2026-12-23 14:30 */
export const DateCell = ({ children }: { children: string }) => (
  <span className="truncate font-ui-number text-ui-text-secondary tabular-nums">{children}</span>
);

export const PersonCell = ({
  name,
  description,
  src,
}: {
  name: string;
  description?: string;
  src?: string;
}) => (
  <span className="flex items-center gap-2">
    <Avatar name={name} src={src} size="sm" />
    <span className="min-w-0">
      <span className="block truncate">{name}</span>
      {description && <Description>{description}</Description>}
    </span>
  </span>
);

/** 最后一列的操作：最多露出两个 <Button variant="ghost" size="sm" flush>，其余收进更多 */
export const ActionsCell = ({ children }: { children: ReactNode }) => (
  <span className="flex items-center gap-3">{children}</span>
);
