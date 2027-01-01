"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { ChartTooltip, type ChartTooltipProps } from "@/components/ui/chart-tooltip";
import { popMotion } from "@/components/ui/parts/transitions";

/** 图里的一个位置。不是元素时用 contextElement 写明在哪个元素里，外面滚动时提示框才会跟着走 */
type Anchor = Element | { getBoundingClientRect: () => DOMRect; contextElement: Element };

export type ChartTipProps = ChartTooltipProps & {
  anchor: Anchor;
  /** 放在哪一边，放不下时自己换边 */
  side?: "top" | "bottom";
  /** 焦点不在图上时按 Esc。焦点在图上时由 useActiveMark 接 */
  onClose: () => void;
};

/**
 * 用 HTML 画的图和环形图的提示框，贴着 anchor。浮在最上面一层，不会被卡片裁掉，也不会撑出滚动条；
 * 靠近窗口边时自己换边。折线、面积和柱状图的提示框在图里面，由 Recharts 摆
 */
export function ChartTip({ anchor, side = "top", onClose, ...content }: ChartTipProps) {
  return (
    <BaseTooltip.Root open onOpenChange={(open) => !open && onClose()}>
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          anchor={anchor}
          side={side}
          sideOffset={8}
          collisionPadding={8}
          className="pointer-events-none z-50"
        >
          {/* 数值在数据表里，读屏不用再念一遍 */}
          <BaseTooltip.Popup aria-hidden className={popMotion}>
            <ChartTooltip {...content} />
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
