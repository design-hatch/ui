"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { Kbd } from "../basic/kbd.tsx";
import { cx, noDrag } from "../common/lib.ts";
import { popMotion } from "../parts/transitions.ts";
import { usePlatform, usePopupContainer } from "../common/platform.tsx";
import { type Shortcut } from "../common/shortcut.ts";
import { shortcutOn } from "../parts/shortcut-keys.ts";

export type TooltipProps = {
  /** 一行放下，不放链接和按钮：能点的内容用浮层 */
  label: ReactNode;
  /** 内容可能很长，例如被截断的文件名：放不下时换行 */
  wrap?: boolean;
  /** 写在后面的快捷键，例如 mod+b */
  shortcut?: Shortcut;
  placement?: "top" | "bottom" | "left" | "right";
  /** 暂时不出现，例如旁边已经写着同样的文字 */
  disabled?: boolean;
  /** 触发它的控件，要能接住传进来的属性和 ref */
  children: ReactElement;
};

/**
 * 文字提示 Tooltip：停留 0.5 秒后出现，键盘停到时马上出现。
 * 只补充说明，不能是唯一写着名称的地方：图标按钮另外要有 aria-label，IconButton 已经配好
 */
export function Tooltip({
  label,
  wrap = false,
  shortcut,
  placement = "top",
  disabled,
  children,
}: TooltipProps) {
  const container = usePopupContainer();
  const keys = shortcutOn(shortcut, usePlatform());
  return (
    <BaseTooltip.Root disabled={disabled}>
      {/* data-popup-open 是菜单展开着的意思，按钮会变成按下的样子。提示出来不算，让给里面的菜单写 */}
      <BaseTooltip.Trigger delay={500} data-popup-open={undefined} render={children} />
      <BaseTooltip.Portal container={container}>
        <BaseTooltip.Positioner
          side={placement}
          sideOffset={8}
          collisionPadding={8}
          className="pointer-events-none z-50"
        >
          <BaseTooltip.Popup
            className={cx(
              "flex items-center gap-2 rounded-ui-md bg-ui-bg-inverse text-ui-xs text-ui-text-inverse shadow-ui-lg forced-colors:border",
              wrap ? "max-w-80 py-1.5 wrap-anywhere" : "h-7 whitespace-nowrap",
              keys ? "pr-1.5 pl-2" : "px-2",
              noDrag,
              popMotion,
            )}
          >
            {label}
            {keys && <Kbd shortcut={keys} tone="inverse" />}
            <BaseTooltip.Arrow className="text-ui-bg-inverse data-[side=bottom]:-top-[5px] data-[side=left]:-right-[7.5px] data-[side=left]:rotate-90 data-[side=right]:-left-[7.5px] data-[side=right]:-rotate-90 data-[side=top]:-bottom-[5px] data-[side=top]:rotate-180 forced-colors:hidden">
              <svg aria-hidden width={10} height={5} viewBox="0 0 10 5" className="block">
                <path d="M0 5 5 0l5 5z" fill="currentColor" />
              </svg>
            </BaseTooltip.Arrow>
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}

/** 包在应用最外层：看过一个提示以后，挨着的几个马上出现，不用每个都等 */
export const TooltipProvider = BaseTooltip.Provider;
