"use client";

import { ScrollArea } from "@base-ui/react/scroll-area";
import type { CSSProperties, ReactNode, Ref } from "react";
import { cx } from "../common/lib.ts";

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
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={ref}
          style={padding}
          className={cx(
            "peer relative flex min-h-0 flex-1 flex-col overflow-auto outline-none",
            contained && "[container-type:inline-size]",
          )}
        >
          {children}
        </div>
        {focusFrame}
      </div>
    );
  return (
    <ScrollArea.Root className="flex min-h-0 flex-1 flex-col">
      <ScrollArea.Viewport
        ref={ref}
        style={padding}
        className="peer relative flex min-h-0 flex-1 flex-col [container-type:inline-size] outline-none"
      >
        <ScrollArea.Content className="flex flex-1 flex-col">{children}</ScrollArea.Content>
      </ScrollArea.Viewport>
      {focusFrame}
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

/** 单元格有底色，会盖住这一块自己的焦点框，所以在最上面另画一圈 */
const focusFrame = (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-0 z-20 hidden outline-2 -outline-offset-2 outline-ui-border-focus peer-focus-visible:block"
  />
);

const thumb = "rounded-ui-full bg-ui-control-off forced-colors:bg-[CanvasText]";
