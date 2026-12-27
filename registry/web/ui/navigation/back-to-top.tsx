"use client";

import { ArrowUp } from "lucide-react";
import { useSyncExternalStore } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { scrollPage } from "@/components/ui/parts/page-jump";
import { riseMotion } from "@/components/ui/parts/transitions";

export type BackToTopProps = {
  /** 右下角还有在线客服这类入口时，往上让开多少，上下叠放不重叠。例如 64 */
  lift?: number;
};

/** 回到顶部 BackToTop：往下滚过两屏后出现在右下角。一个页面放一个，写在最后 */
export function BackToTop({ lift = 0 }: BackToTopProps) {
  const shown = useSyncExternalStore(
    subscribe,
    () => isFar() && hasRoom(lift),
    () => false,
  );
  return (
    <div
      data-shown={shown || undefined}
      // Cookie 提示打开时，它的高度写在 --ui-bottom-space 上
      style={{ marginBottom: `calc(${lift}px + var(--ui-bottom-space, 0px))` }}
      className={cx(
        "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 ui-tablet:right-6 ui-tablet:bottom-6 print:hidden",
        riseMotion,
      )}
    >
      <IconButton
        icon={<ArrowUp />}
        label="回到顶部"
        tooltip="left"
        variant="elevated"
        size="lg"
        onClick={() => {
          scrollPage(0);
          focusStart();
        }}
      />
    </div>
  );
}

/** 到了顶部按钮就没了，焦点放到页面开头：接着按 Tab，和刚打开页面时一样 */
function focusStart() {
  const { body } = document;
  body.tabIndex = -1;
  body.focus({ preventScroll: true });
  body.removeAttribute("tabindex");
}

function subscribe(listener: () => void) {
  addEventListener("scroll", listener, { passive: true });
  addEventListener("resize", listener);
  // Cookie 提示打开、关掉、变高
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributeFilter: ["style"] });
  return () => {
    observer.disconnect();
    removeEventListener("scroll", listener);
    removeEventListener("resize", listener);
  };
}

const isFar = () => scrollY > innerHeight * 2;

/** 手机横过来、Cookie 提示又很高时，往上让开就出了屏幕，或者被顶部导航挡住。按钮高 48，导航高 72，再加上下的间隔 */
function hasRoom(lift: number) {
  const space = document.documentElement.style.getPropertyValue("--ui-bottom-space");
  return innerHeight - lift - (Number.parseFloat(space) || 0) >= 160;
}
