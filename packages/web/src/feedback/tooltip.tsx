"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";
import { popMotion } from "../parts/transitions.ts";

export type TooltipProps = {
  /** 一句话说完，不放链接和按钮 */
  label: ReactNode;
  placement?: "top" | "bottom" | "left" | "right";
  /** 触发它的控件，要能接住传进来的属性和 ref */
  children: ReactElement;
  classNames?: {
    /** 弹出来的那一块：最宽多少、留白 */
    panel?: string;
  };
};

/**
 * 文字提示 Tooltip：停留 0.3 秒后出现，键盘停到时马上出现，按 Esc 关闭。
 * 手机上没有悬停，重要的说明直接写在页面上。图标按钮另外要有名称，IconButton 已经配好
 */
export function Tooltip({ label, placement = "top", children, classNames }: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={300} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={placement}
          sideOffset={8}
          collisionPadding={8}
          className="z-50"
        >
          <BaseTooltip.Popup
            className={mergeClasses(
              "max-w-70 rounded-ui-lg bg-ui-bg-inverse px-3 py-2 text-ui-md wrap-anywhere text-ui-text-inverse forced-colors:border",
              popMotion,
              classNames?.panel,
            )}
          >
            {label}
            <BaseTooltip.Arrow className="data-[side=bottom]:-top-1.5 data-[side=left]:-right-[9px] data-[side=left]:rotate-90 data-[side=right]:-left-[9px] data-[side=right]:-rotate-90 data-[side=top]:-bottom-1.5 data-[side=top]:rotate-180 forced-colors:hidden">
              <svg
                aria-hidden
                width={12}
                height={6}
                viewBox="0 0 12 6"
                className="text-ui-bg-inverse"
              >
                <path d="M0 6 6 0l6 6z" fill="currentColor" />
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
