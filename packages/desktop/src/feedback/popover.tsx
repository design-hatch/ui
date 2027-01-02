"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { X } from "lucide-react";
import { type ComponentProps, type ReactElement, type ReactNode, useRef } from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { isVisible, mergeClasses, thinScroll } from "../common/lib.ts";
import { floatingBox, floatingLayer, floatingMark } from "../parts/floating.ts";
import { usePopupContainer } from "../common/platform.tsx";

type Placement = Pick<
  ComponentProps<typeof BasePopover.Positioner>,
  "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
>;

type PopupProps = ComponentProps<typeof BasePopover.Popup>;

/** 标题和 aria-label 至少写一个，读屏才知道打开的是什么 */
type Named =
  { title: ReactNode; "aria-label"?: undefined } | { title?: undefined; "aria-label": string };

export type PopoverClassNames = {
  /** 整块面板：宽度、圆角。默认宽 280 */
  panel?: string;
  header?: string;
  /** 放内容的那一块。自己排一整块面板的，留白、滚动也自己来：gap-0 overflow-hidden p-0 */
  content?: string;
  footer?: string;
};

export type PopoverProps = Placement &
  Named & {
    /** 点它打开：Button、IconButton 或别的按钮。用 anchor 指定贴着谁时可以不传，什么时候开由 open 决定 */
    trigger?: ReactElement;
    /** 标题行右边放什么，例如“清空”。不传是关闭按钮；底部已经有“取消”时传 null */
    trailing?: ReactNode;
    /** 底部的按钮，用 ActionRow 排。点了要收起的，用 PopoverClose 包一层 */
    footer?: ReactNode;
    /** 要由外面决定开关时才传，例如保存成功才关 */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** 关掉后焦点去哪里，默认回到打开它的按钮。那个按钮会消失时才写 */
    finalFocus?: PopupProps["finalFocus"];
    /** 打开后先停在哪里，默认是内容里第一个能停的。第一个是“全部标为已读”这类按钮的，要自己写 */
    initialFocus?: PopupProps["initialFocus"];
    children: ReactNode;
    classNames?: PopoverClassNames;
  };

const FIELD = "input, textarea, select, button, a[href], [tabindex]";

/** 内容里第一个能停的控件 */
const firstField = (body: HTMLElement | null) =>
  [...(body?.querySelectorAll<HTMLElement>(FIELD) ?? [])].find(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(":disabled, [aria-disabled=true]") &&
      // 只为提交写的 <input type="hidden"> 停不上去
      isVisible(element),
  );

/**
 * 浮层 Popover：点按后出现在旁边，放简短的说明或几个控件，点外面或按 Esc 关掉。
 * 切到别的应用时留着，方便去抄内容。内容多于一屏时改用对话框或新页面
 */
export function Popover({
  trigger,
  title,
  "aria-label": label,
  trailing,
  footer,
  open,
  onOpenChange,
  finalFocus,
  initialFocus,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  children,
  classNames = {},
  ...place
}: PopoverProps) {
  const body = useRef<HTMLDivElement>(null);
  return (
    <BasePopover.Root open={open} onOpenChange={(next) => onOpenChange?.(next)}>
      {trigger && <BasePopover.Trigger render={trigger} />}
      <BasePopover.Portal container={usePopupContainer()}>
        <BasePopover.Positioner
          {...place}
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={8}
          className={floatingLayer}
        >
          <BasePopover.Popup
            {...floatingMark}
            aria-label={label}
            // 要填的先停在第一项上，不停在“清空”上。没有能停的就停在关闭上
            initialFocus={initialFocus ?? (() => firstField(body.current) ?? true)}
            finalFocus={finalFocus}
            className={mergeClasses(
              floatingBox,
              "flex max-h-(--available-height) w-70 max-w-(--available-width) flex-col overflow-hidden data-ending-style:pointer-events-none",
              classNames.panel,
            )}
          >
            {title !== undefined && (
              <div
                className={mergeClasses(
                  "flex shrink-0 items-center gap-2 px-4 pt-4",
                  classNames.header,
                )}
              >
                <BasePopover.Title className="min-w-0 flex-1 text-ui-sm font-ui-semibold wrap-anywhere text-ui-text-primary">
                  {title}
                </BasePopover.Title>
                {trailing === undefined ? (
                  <PopoverClose
                    render={<IconButton icon={X} label="关闭" size="sm" tooltip={false} />}
                  />
                ) : (
                  trailing
                )}
              </div>
            )}
            <div
              ref={body}
              className={mergeClasses(
                "relative flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain px-4 text-ui-sm wrap-anywhere text-ui-text-secondary",
                title === undefined ? "pt-4" : "pt-3",
                footer ? "pb-3" : "pb-4",
                thinScroll,
                classNames.content,
              )}
            >
              {children}
            </div>
            {footer && (
              <div className={mergeClasses("shrink-0 px-4 pb-4", classNames.footer)}>{footer}</div>
            )}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

/** 点了就收起浮层的按钮：<PopoverClose render={<Button variant="secondary">取消</Button>} /> */
export const PopoverClose = ({ render }: { render: ReactElement }) => (
  <BasePopover.Close render={render} />
);

export type PopoverTitleProps = {
  className?: string;
  children: ReactNode;
};

/** 不传 title、标题自己排时用它写，读屏拿它当浮层的名称 */
export const PopoverTitle = ({ className, children }: PopoverTitleProps) => (
  <BasePopover.Title className={mergeClasses("text-ui-text-primary", className)}>
    {children}
  </BasePopover.Title>
);
