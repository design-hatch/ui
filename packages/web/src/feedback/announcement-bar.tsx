"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { X } from "lucide-react";
import { useFocusReturn } from "@ui/base-web/focus-return";
import { type ReactNode, useRef } from "react";
import { cx, focusRing, mergeClasses } from "../common/lib.ts";
import { dismissMotion } from "../parts/transitions.ts";

const TONES = {
  solid: {
    bar: "ground-ui-brand bg-ui-brand-solid text-ui-brand-on-solid",
    close: "hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed",
  },
  subtle: {
    bar: "bg-ui-brand-muted text-ui-text-primary",
    close: "hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
  },
};

export type AnnouncementBarProps = {
  /** 全站最重要的一件事用 solid，长期挂着的用 subtle */
  tone?: keyof typeof TONES;
  /** 一句话说完，写清楚时间。手机上要换成短一点的说法时，按断点写两份，用 ui-tablet:hidden 和 max-ui-tablet:hidden 切换 */
  children: ReactNode;
  /** 去哪里看详情，放 <Link variant="arrow">，字和箭头在这里会小一号。手机上在文字下面，平板起接在后面 */
  actions?: ReactNode;
  /** 点了关闭。传了才有关闭按钮，由外面把 visible 改成 false，要不要下次还显示也在这里记。正在维护这类不让关的不传 */
  onClose?: () => void;
  /** 改成 false 时收起来，焦点回到进来之前的地方 */
  visible?: boolean;
  /** 改最外层，例如底色 */
  className?: string;
  classNames?: {
    /** 放文字和操作的那一块：间隔、字号 */
    content?: string;
  };
};

/** 公告条 AnnouncementBar：放在顶部导航上面，跟着页面滚走。同时只放一条 */
export function AnnouncementBar({
  tone = "solid",
  children,
  actions,
  onClose,
  visible = true,
  className,
  classNames,
}: AnnouncementBarProps) {
  const box = useRef<HTMLDivElement>(null);
  const focus = useFocusReturn(box, visible, { keyboardOnly: true });
  const look = TONES[tone];
  return (
    <Collapsible.Root
      ref={box}
      {...focus}
      open={visible}
      // 关掉以后去掉名字，读屏不会再念到一个空的“公告”
      render={
        <section
          aria-label={visible ? "公告" : undefined}
          className={mergeClasses(look.bar, className)}
        />
      }
    >
      <Collapsible.Panel className={dismissMotion}>
        <div className="flex min-h-11 items-center gap-3 px-4 py-3 ui-tablet:px-6 ui-tablet:py-1.5 forced-colors:border-b">
          {/* 和右边的关闭一样宽，文字才在正中 */}
          {onClose && <span className="hidden w-8 shrink-0 ui-tablet:block" />}
          <div
            className={mergeClasses(
              "flex min-w-0 flex-1 flex-col items-start gap-x-3 gap-y-0.5 text-ui-md ui-tablet:flex-row ui-tablet:items-center ui-tablet:justify-center",
              classNames?.content,
            )}
          >
            <div className="font-ui-medium">{children}</div>
            {actions && (
              <div className="flex shrink-0 items-center gap-4 [&_a]:text-[length:inherit] [&_a]:leading-[inherit] [&_a>svg]:size-4">
                {actions}
              </div>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              aria-label="关闭公告"
              onClick={onClose}
              className={cx(
                "relative inline-flex size-8 shrink-0 items-center justify-center rounded-ui-full transition-colors duration-ui-fast before:absolute before:-inset-1.5",
                focusRing,
                look.close,
              )}
            >
              <X size={20} />
            </button>
          )}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
