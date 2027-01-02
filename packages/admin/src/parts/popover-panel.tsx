"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ComponentProps } from "react";
import { mergeClasses } from "../common/lib.ts";
import { floatingBox, floatingLayer } from "./floating.ts";

export type PopoverPlacement = {
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
};

export type PopoverPanelProps = PopoverPlacement &
  Omit<ComponentProps<typeof BasePopover.Popup>, "className"> & {
    /** 贴着谁，不传就是触发它的按钮 */
    anchor?: Element | null;
    className?: string;
  };

/** 气泡卡片和气泡确认共用的一块：位置、底色、动效。留白和滚动由用它的写 */
export function PopoverPanel({
  side = "bottom",
  align = "center",
  anchor,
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
            "flex max-h-(--available-height) max-w-(--available-width) flex-col overflow-hidden",
            className,
          )}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
