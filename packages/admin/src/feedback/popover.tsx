"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { floatingBox, floatingLayer } from "../parts/floating.ts";
import { cx, mergeClasses } from "../common/lib.ts";

export type PopoverPlacement = {
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
};

export type PopoverPanelProps = PopoverPlacement &
  Omit<ComponentProps<typeof BasePopover.Popup>, "className"> & {
    /** 贴着谁，不传就是触发它的按钮 */
    anchor?: Element | null;
    /** 四周不留白，由内容自己写 */
    bare?: boolean;
    className?: string;
  };

/** 气泡卡片和气泡确认共用的一块：位置、底色、动效 */
export function PopoverPanel({
  side = "bottom",
  align = "center",
  anchor,
  bare = false,
  className,
  ...rest
}: PopoverPanelProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        anchor={anchor}
        sideOffset={4}
        collisionPadding={8}
        className={floatingLayer}
      >
        <BasePopover.Popup
          {...rest}
          className={mergeClasses(
            floatingBox,
            "flex max-h-(--available-height) max-w-(--available-width) flex-col overflow-y-auto",
            !bare && "p-4",
            className,
          )}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export type PopoverProps = PopoverPlacement & {
  /** 点它打开：Button、IconButton 或别的按钮 */
  trigger?: ReactElement;
  /** 点的不是按钮时代替 trigger，例如日历上的日程：气泡贴着它，什么时候开由 open 决定 */
  anchor?: Element | null;
  /** 鼠标停上去也打开。只用来看的内容才开，里面要填、要选的用点击 */
  openOnHover?: boolean;
  /** 不写标题时，里面要有别的标题，放 PopoverTitle */
  title?: string;
  /** 里面没有标题时，给读屏念的名称 */
  "aria-label"?: string;
  /** 宽度跟着内容走，不固定成 280。放高级筛选、日期面板这些自己定宽度的内容时用 */
  fit?: boolean;
  /** 四周不留白，间距也由内容自己写。里面分成固定的头、滚动的列表和底栏时，和 fit 一起用，例如铃铛里的消息 */
  bare?: boolean;
  /** 要由外面决定开关时才传，例如点了里面的按钮就关 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
};

/** 气泡卡片 Popover：看更多内容，可以放按钮。只有一行字的说明用文字提示 */
export function Popover({
  trigger,
  anchor,
  openOnHover = false,
  title,
  fit = false,
  bare = false,
  open,
  onOpenChange,
  side,
  align,
  children,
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
        bare={bare}
        aria-label={label}
        className={cx(!bare && "gap-2", !fit && "w-70")}
      >
        {title !== undefined && <PopoverTitle>{title}</PopoverTitle>}
        {children}
      </PopoverPanel>
    </BasePopover.Root>
  );
}

/** 气泡里的标题，读屏拿它当气泡的名称 */
export const PopoverTitle = ({ children }: { children: ReactNode }) => (
  <BasePopover.Title className="text-ui-md font-ui-semibold text-ui-text-primary">
    {children}
  </BasePopover.Title>
);
