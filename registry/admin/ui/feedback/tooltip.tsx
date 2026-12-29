"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { useKeyText } from "@/components/ui/kbd";
import { cx } from "@/components/ui/lib";
import { popMotion } from "@/components/ui/parts/transitions";

export type TooltipProps = {
  /** 一行放下，不放链接和按钮 */
  label: ReactNode;
  /** 内容可能很长，例如列出收起来的全部标签：放不下时换行 */
  wrap?: boolean;
  /** 写在后面的快捷键，例如 mod+b */
  shortcut?: string;
  placement?: "top" | "bottom" | "left" | "right";
  /** 暂时不出现，例如旁边已经写着同样的文字 */
  disabled?: boolean;
  /** 触发它的控件，要能接住传进来的属性和 ref */
  children: ReactElement;
};

/**
 * 文字提示 Tooltip：停留 0.3 秒后出现，键盘停到时马上出现。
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
  return (
    <BaseTooltip.Root disabled={disabled}>
      {/* data-popup-open 是菜单展开着的意思，按钮会变成按下的样子。提示出来不算，让给里面的菜单写 */}
      <BaseTooltip.Trigger delay={300} data-popup-open={undefined} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={placement}
          sideOffset={8}
          collisionPadding={8}
          className="z-50"
        >
          <BaseTooltip.Popup
            className={cx(
              "flex items-center gap-2 rounded-ui-md bg-ui-bg-inverse px-2 text-ui-xs font-medium text-ui-text-inverse forced-colors:border",
              wrap ? "max-w-80 py-1.5 wrap-anywhere" : "h-7 whitespace-nowrap",
              popMotion,
            )}
          >
            {label}
            {shortcut && <Shortcut keys={shortcut} />}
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

const Shortcut = ({ keys }: { keys: string }) => (
  <span className="font-ui-number font-normal opacity-70">{useKeyText(keys)}</span>
);

/** 包在应用最外层：看过一个提示以后，挨着的几个马上出现，不用每个都等 */
export const TooltipProvider = BaseTooltip.Provider;
