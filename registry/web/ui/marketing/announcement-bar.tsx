"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ArrowRight, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { useFocusReturn } from "@/components/ui/parts/focus-return";
import { cx, focusRing } from "@/components/ui/lib";
import { NavLink } from "@/components/ui/nav-link";
import { dismissMotion } from "@/components/ui/parts/transitions";

const TONES = {
  solid: {
    bar: "bg-ui-brand-solid text-ui-brand-on-solid",
    link: "focus-visible:outline-ui-brand-on-solid",
    close:
      "hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed focus-visible:outline-ui-brand-on-solid",
  },
  subtle: {
    bar: "bg-ui-brand-muted text-ui-text-primary",
    link: "text-ui-brand-text",
    close: "hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
  },
};

export type AnnouncementBarProps = {
  /** 全站最重要的一件事用 solid，长期挂着的用 subtle */
  tone?: keyof typeof TONES;
  /** 一句话说完，写清楚时间 */
  children: ReactNode;
  /** 手机上地方小，换成短一点的说法 */
  shortText?: ReactNode;
  /** 去哪里看详情 */
  link?: { label: string; href: string };
  /** 不让关，例如正在维护 */
  permanent?: boolean;
  /** 关掉以后由项目记下来，下次不再显示 */
  onClose?: () => void;
};

/** 公告条 AnnouncementBar：放在顶部导航上面，跟着页面滚走。同时只放一条 */
export function AnnouncementBar({
  tone = "solid",
  children,
  shortText,
  link,
  permanent = false,
  onClose,
}: AnnouncementBarProps) {
  const [open, setOpen] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const focus = useFocusReturn(box, open);
  const look = TONES[tone];
  return (
    <Collapsible.Root
      ref={box}
      {...focus}
      open={open}
      onOpenChange={setOpen}
      // 关掉以后去掉名字，读屏不会再念到一个空的“公告”
      render={<section aria-label={open ? "公告" : undefined} className={look.bar} />}
    >
      <Collapsible.Panel className={dismissMotion}>
        <div className="flex min-h-11 items-center gap-3 px-4 py-3 ui-tablet:px-6 ui-tablet:py-1.5 forced-colors:border-b">
          {/* 和右边的关闭一样宽，文字才在正中 */}
          {!permanent && <span className="hidden w-8 shrink-0 ui-tablet:block" />}
          <div className="flex min-w-0 flex-1 flex-col items-start gap-x-3 gap-y-0.5 text-ui-md ui-tablet:flex-row ui-tablet:items-center ui-tablet:justify-center">
            <p className="font-medium">
              {shortText ? (
                <>
                  <span className="ui-tablet:hidden">{shortText}</span>
                  <span className="hidden ui-tablet:inline">{children}</span>
                </>
              ) : (
                children
              )}
            </p>
            {link && (
              <NavLink
                href={link.href}
                className={cx(
                  "inline-flex shrink-0 items-center gap-1 rounded-ui-xs font-semibold underline-offset-4 hover:underline",
                  focusRing,
                  look.link,
                )}
              >
                {link.label}
                <ArrowRight size={16} className="shrink-0" />
              </NavLink>
            )}
          </div>
          {!permanent && (
            <button
              type="button"
              aria-label="关闭公告"
              onClick={() => {
                setOpen(false);
                onClose?.();
              }}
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
