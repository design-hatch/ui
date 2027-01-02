"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { PopoverPanel, type PopoverPlacement } from "../parts/popover-panel.tsx";

export type PopoverProps = PopoverPlacement & {
  /** 点它打开：Button、IconButton 或别的按钮 */
  trigger?: ReactElement;
  /** 点的不是按钮时代替 trigger，例如日历上的日程：气泡贴着它，什么时候开由 open 决定 */
  anchor?: Element | null;
  /** 鼠标停上去也打开。只用来看的内容才开，里面要填、要选的用点击 */
  openOnHover?: boolean;
  /** 内容上面的标题，也是给读屏念的名称。自己排标题时用 PopoverTitle */
  title?: ReactNode;
  /** 里面没有标题时，给读屏念的名称 */
  "aria-label"?: string;
  /** 固定在上面，不跟着内容滚动 */
  header?: ReactNode;
  children: ReactNode;
  /** 固定在下面，上边有线 */
  footer?: ReactNode;
  /** 默认 280。auto 跟着内容走，放高级筛选、日期面板这些自己定宽度的内容时用 */
  width?: "md" | "auto";
  /** 要由外面决定开关时才传，例如点了里面的按钮就关 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** content 是中间能滚动的那块，默认四周留 16 */
  classNames?: { panel?: string; header?: string; content?: string; footer?: string };
};

/** 气泡卡片 Popover：看更多内容，可以放按钮。只有一行字的说明用文字提示 */
export function Popover({
  trigger,
  anchor,
  openOnHover = false,
  title,
  header,
  children,
  footer,
  width = "md",
  open,
  onOpenChange,
  side,
  align,
  classNames,
  "aria-label": label,
}: PopoverProps) {
  return (
    <BasePopover.Root open={open} onOpenChange={(next) => onOpenChange?.(next)}>
      {trigger && (
        <BasePopover.Trigger
          render={trigger}
          openOnHover={openOnHover}
          // 从按钮移到气泡上要经过一小段空隙
          closeDelay={100}
        />
      )}
      <PopoverPanel
        anchor={anchor}
        side={side}
        align={align}
        aria-label={label}
        className={mergeClasses(width === "md" && "w-70", classNames?.panel)}
      >
        {header && (
          <div className={mergeClasses("shrink-0 px-4 py-3", classNames?.header)}>{header}</div>
        )}
        <div
          className={mergeClasses(
            "relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4",
            classNames?.content,
          )}
        >
          {title !== undefined && <PopoverTitle>{title}</PopoverTitle>}
          {children}
        </div>
        {footer && (
          <div
            className={mergeClasses(
              "shrink-0 border-t border-ui-border-default px-4 py-3",
              classNames?.footer,
            )}
          >
            {footer}
          </div>
        )}
      </PopoverPanel>
    </BasePopover.Root>
  );
}

/** 气泡里的标题，读屏拿它当气泡的名称 */
export const PopoverTitle = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <BasePopover.Title
    className={mergeClasses("text-ui-md font-ui-semibold text-ui-text-primary", className)}
  >
    {children}
  </BasePopover.Title>
);
