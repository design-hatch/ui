"use client";

import { ScrollArea as Base } from "@base-ui/react/scroll-area";
import type { ReactNode, Ref, UIEventHandler } from "react";
import { cx, focusInner, mergeClasses } from "../common/lib.ts";

/** 只滚一边时，另一边藏起来，里面的文字才会截断，不会把内容撑宽 */
const OVERFLOW = {
  vertical: "hidden scroll",
  horizontal: "scroll hidden",
  both: "scroll",
} as const;

export type ScrollAreaProps = {
  /** 往哪边滚 */
  direction?: keyof typeof OVERFLOW;
  /** 外框的大小，例如 min-h-0 flex-1、max-h-60 */
  className?: string;
  /** 顶上吸着表头时写它的高度，竖的滚动条从它下面开始 */
  insetTop?: number;
  /** 滚动的那个元素：量位置、滚到某一处用 */
  viewportRef?: Ref<HTMLDivElement>;
  onScroll?: UIEventHandler<HTMLDivElement>;
  /** 里面本来就有能停的东西（表格、列表、按钮）时传 false，Tab 不在滚动区上多停一次 */
  focusable?: boolean;
  /** 键盘能停上去的要有名称，读屏念它 */
  label?: string;
  /** 内边距写在里面的内容上 */
  children: ReactNode;
};

/** 滚动条 ScrollBar：平时是细条，鼠标靠近后变宽，内容放得下时不出现。两个平台一样，不占内容的宽度 */
export function ScrollArea({
  direction = "vertical",
  className,
  insetTop,
  viewportRef,
  onScroll,
  focusable = true,
  label,
  children,
}: ScrollAreaProps) {
  return (
    // 自己就是一张圆角卡片时，滚动条的底不会露到圆角外面
    <Base.Root className={mergeClasses("relative flex flex-col overflow-clip", className)}>
      <Base.Viewport
        ref={viewportRef}
        onScroll={onScroll}
        // 放得下时它自己会改成不能停
        {...(!focusable && { tabIndex: -1 })}
        role={focusable && label ? "region" : undefined}
        aria-label={focusable ? label : undefined}
        style={{ overflow: OVERFLOW[direction] }}
        className={cx(
          // 滚到头了不带着外面一起滚。自己没有东西可滚的不拦，外面的页面才滚得动
          "relative min-h-0 flex-1 rounded-[inherit] data-has-overflow-x:overscroll-x-contain data-has-overflow-y:overscroll-y-contain",
          // 藏起系统的滚动条。Base UI 靠临时加的 <style> 藏，有内容安全策略时加不上
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          focusInner,
        )}
      >
        <Base.Content style={direction === "vertical" ? { minWidth: 0 } : undefined}>
          {children}
        </Base.Content>
      </Base.Viewport>
      {direction !== "horizontal" && <Bar vertical insetTop={insetTop} />}
      {direction !== "vertical" && <Bar />}
      {direction === "both" && <Base.Corner />}
    </Base.Root>
  );
}

const Bar = ({ vertical = false, insetTop }: { vertical?: boolean; insetTop?: number }) => (
  <Base.Scrollbar
    orientation={vertical ? "vertical" : "horizontal"}
    style={{ marginTop: insetTop }}
    className={cx(
      "group/bar z-1 flex items-center rounded-ui-full transition-colors duration-ui-fast hover:bg-ui-bg-hover active:bg-ui-bg-hover",
      // 两头让开 4：铺满圆角 16 的卡片时，滑块不会被圆角切掉
      vertical ? "my-1 w-3 flex-col py-0.5" : "mx-1 h-3 px-0.5",
    )}
  >
    <Base.Thumb
      className={cx(
        "rounded-ui-full bg-ui-text-disabled opacity-70 duration-ui-fast group-hover/bar:opacity-100 group-active/bar:bg-ui-border-strong group-active/bar:opacity-100 forced-colors:bg-[CanvasText]",
        // 长度跟着内容变，不加过渡，不然会慢半拍
        vertical
          ? "w-1 transition-[width,opacity,background-color] group-hover/bar:w-2 group-active/bar:w-2"
          : "h-1 transition-[height,opacity,background-color] group-hover/bar:h-2 group-active/bar:h-2",
      )}
    />
  </Base.Scrollbar>
);
