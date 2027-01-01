"use client";

import { ScrollArea } from "@base-ui/react/scroll-area";
import type { CSSProperties, ReactNode, Ref } from "react";
import { cx } from "@/components/ui/lib";

export type TableScrollerProps = {
  /** 横向的滚动条单独占一条。换这个值会重建里面的表格，焦点和滚动位置都会丢 */
  strip: boolean;
  /** 里面有东西要和看得见的这一块一样宽，用 100cqw 量 */
  contained: boolean;
  /** 固定的行和列占了多少：用键盘走到的格子，不会藏在它们下面 */
  padding: CSSProperties;
  children: ReactNode;
  ref: Ref<HTMLDivElement>;
};

/** 表格里滚动的那一块。有固定列时，横向的滚动条单独占一条、一直露着，看得出中间还有内容 */
export function TableScroller({ strip, contained, padding, children, ref }: TableScrollerProps) {
  if (!strip)
    return (
      <div
        ref={ref}
        style={padding}
        className={cx(
          "relative flex min-h-0 flex-1 flex-col overflow-auto",
          contained && "[container-type:inline-size]",
        )}
      >
        {children}
      </div>
    );
  return (
    <ScrollArea.Root className="flex min-h-0 flex-1 flex-col">
      <ScrollArea.Viewport
        ref={ref}
        style={padding}
        className="peer relative flex min-h-0 flex-1 flex-col [container-type:inline-size] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ui-border-focus"
      >
        <ScrollArea.Content className="flex flex-1 flex-col">{children}</ScrollArea.Content>
      </ScrollArea.Viewport>
      {/* 焦点框会被单元格盖住，高对比度下在最上面另画一圈 */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 hidden forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:peer-focus-visible:block"
      />
      <ScrollArea.Scrollbar
        orientation="horizontal"
        style={{ position: "relative" }}
        className="flex h-3 shrink-0 items-center px-1"
      >
        <ScrollArea.Thumb className={cx(thumb, "h-1.5")} />
      </ScrollArea.Scrollbar>
      {/* 停在横向那一条的上面 */}
      <ScrollArea.Scrollbar className="bottom-3! z-20 flex w-3 justify-center py-1 opacity-0 transition-opacity duration-ui-fast data-hovering:opacity-100 data-scrolling:opacity-100">
        <ScrollArea.Thumb className={cx(thumb, "w-1.5")} />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}

const thumb = "rounded-ui-full bg-ui-control-off forced-colors:bg-[CanvasText]";
