"use client";

import { Menu } from "@base-ui/react/menu";
import type { ComponentProps, ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { floatingBase, floatingLayer, floatingMark } from "./floating.ts";
import { fadeMotion, popMotion } from "./transitions.ts";
import { usePopupContainer } from "../common/platform.tsx";

/** 最窄多少：200、220、240、260。最宽都是 400 */
const WIDTHS = { sm: "min-w-50", md: "min-w-55", lg: "min-w-60", xl: "min-w-65" } as const;
export type MenuWidth = keyof typeof WIDTHS;

export type MenuPanelProps = Pick<
  ComponentProps<typeof Menu.Positioner>,
  "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
> &
  Pick<ComponentProps<typeof Menu.Popup>, "ref" | "finalFocus" | "onKeyDown"> & {
    width?: MenuWidth;
    className?: string;
    /** 在鼠标的位置弹出：直接淡入，不移动 */
    atPointer?: boolean;
    children: ReactNode;
  };

/** 菜单的面板，放在 Menu.Root 或 ContextMenu.Root 里。下拉菜单、右键菜单、菜单栏、托盘菜单共用 */
export function MenuPanel({
  ref,
  width = "md",
  atPointer = false,
  finalFocus,
  onKeyDown,
  className,
  children,
  ...place
}: MenuPanelProps) {
  return (
    <Menu.Portal container={usePopupContainer()}>
      <Menu.Positioner
        collisionPadding={8}
        // 左上角正好在鼠标的位置
        {...(atPointer && { sideOffset: 0, alignOffset: 0 })}
        {...place}
        className={floatingLayer}
      >
        <Menu.Popup
          ref={ref}
          {...floatingMark}
          finalFocus={finalFocus}
          onKeyDown={onKeyDown}
          className={mergeClasses(
            floatingBase,
            atPointer ? fadeMotion : popMotion,
            "group/menu flex max-h-(--available-height) max-w-100 flex-col overflow-y-auto overscroll-contain p-1",
            WIDTHS[width],
            className,
          )}
        >
          {children}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  );
}
