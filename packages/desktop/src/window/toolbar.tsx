"use client";

import { useFocusReturn } from "@ui/base-web/focus-return";
import { type ComponentProps, type MouseEvent, type ReactNode, useRef } from "react";
import { dragArea, mergeClasses, noDrag } from "../common/lib.ts";
import { fitTools } from "../parts/toolbar-fit.ts";
import { More, Tool, type ToolbarTool, Tools, useRoom } from "../parts/tools.tsx";
import { useDragRegion } from "../common/platform.tsx";
import { useMergedTitleBar } from "../parts/merged-title-bar.ts";

export type { ToolAnchor, ToolbarTool } from "../parts/tools.tsx";

export type ToolbarClassNames = {
  title?: string;
};

export type ToolbarProps = Omit<
  ComponentProps<"div">,
  "title" | "children" | "className" | "ref"
> & {
  /** 标题前面的，例如返回、取消选择 */
  leading?: ReactNode;
  /** 传文字就是这一页的 h1。传节点原样放，例如 Breadcrumb */
  title: ReactNode;
  /** 标题后面的小字：128、“5 人”、“已保存” */
  badge?: ReactNode;
  /** 工具前面的，例如 variant="elevated" 的分段按钮 */
  children?: ReactNode;
  tools?: readonly ToolbarTool[];
  /** 最右边的操作，用 size="lg" 的 Button，主要按钮最多一个 */
  actions?: ReactNode;
  className?: string;
  classNames?: ToolbarClassNames;
};

/**
 * 工具栏 Toolbar：内容卡片上面的标题行，直接放在窗口底色上。左边写现在在哪里，右边放操作。
 * 窗口变窄时标题先截短，工具再从最后一个往前收进“更多”
 */
export function Toolbar({
  leading,
  title,
  badge,
  children,
  tools = [],
  actions,
  className,
  classNames = {},
  ...rest
}: ToolbarProps) {
  const merged = useMergedTitleBar();
  const dragRegion = useDragRegion();
  const row = useRef<HTMLDivElement>(null);
  const leave = useFocusReturn(row);
  const ownClicks = useOwnClicks();
  // 别的都放好、标题缩到最短以后，工具还能用多宽
  const room = useRoom(row, (box) => {
    const parts = [...box.children] as HTMLElement[];
    const used = parts.map((part) =>
      "title" in part.dataset ? leastTitle(part) : part.offsetWidth,
    );
    const group = box.querySelector<HTMLElement>("[role=toolbar]")?.offsetWidth ?? 0;
    return used.reduce((left, width) => left - width - SPACE, box.clientWidth + SPACE) + group;
  });
  const { shown, hidden, pinned } = fitTools(tools, room);
  const Title = typeof title === "string" ? "h1" : "div";
  return (
    <div
      {...rest}
      {...ownClicks}
      ref={row}
      onFocus={leave.onFocus}
      {...(merged && dragRegion)}
      className={mergeClasses(
        "flex min-h-ui-control-md shrink-0 items-center gap-3 select-none",
        merged && dragArea,
        className,
      )}
    >
      {leading && (
        <div className={mergeClasses("flex shrink-0 items-center", noDrag)}>{leading}</div>
      )}
      <Title
        data-title=""
        className={mergeClasses(
          "min-w-0",
          !leading && "pl-2",
          typeof title === "string"
            ? "truncate text-ui-3xl font-ui-bold text-ui-text-primary"
            : noDrag,
          classNames.title,
        )}
      >
        {title}
      </Title>
      {badge !== undefined && (
        <span className="shrink-0 font-ui-number text-ui-md text-ui-text-tertiary">
          {typeof badge === "number" ? badge.toLocaleString("en-US") : badge}
        </span>
      )}
      <div className={mergeClasses("ml-auto flex shrink-0 items-center gap-3", noDrag)}>
        {children}
        {tools.length > 0 && (
          <Tools
            label="工具"
            className="flex items-center gap-0.5 rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-1 shadow-ui-sm forced-colors:outline"
          >
            {shown.map((tool) => (
              <Tool key={tool.key} tool={tool} />
            ))}
            <More hidden={hidden} />
            {pinned.map((tool) => (
              <Tool key={tool.key} tool={tool} />
            ))}
          </Tools>
        )}
        {actions}
      </div>
    </div>
  );
}

/** 标题行里各块之间，等于 gap-3 */
const SPACE = 12;

/** 标题最短截到 120。面包屑自己写了最窄多少，前面还有 8 的留白 */
function leastTitle(title: HTMLElement) {
  const inside = title.firstElementChild;
  const own = inside ? Number.parseFloat(getComputedStyle(inside).minWidth) + 8 : 0;
  return Math.min(title.scrollWidth, Math.max(120, own || 0));
}

/**
 * 选中几项以后常常原地换一条：在“删除”上连点两下，第二下会落在刚换上来的按钮上。
 * 没在这一行里点过第一下的，后面几下都不算
 */
function useOwnClicks() {
  const own = useRef(false);
  const onCapture = (event: MouseEvent) => {
    if (event.detail === 1) own.current = true;
    if (event.detail < 2 || own.current) return;
    event.preventDefault();
    event.stopPropagation();
  };
  return {
    onMouseDownCapture: onCapture,
    onClickCapture: onCapture,
    onDoubleClickCapture: onCapture,
  };
}
