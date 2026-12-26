"use client";

import { ArrowUp } from "lucide-react";
import { useSyncExternalStore } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { scrollPage } from "@/components/ui/page-jump";
import { riseMotion } from "@/components/ui/transitions";

export type BackToTopProps = {
  /** 右下角还有在线客服这类入口时，往上让开多少，上下叠放不重叠。例如 64 */
  lift?: number;
};

/** 回到顶部 BackToTop：往下滚过两屏后出现在右下角。一个页面放一个，写在最后 */
export function BackToTop({ lift = 0 }: BackToTopProps) {
  const shown = useSyncExternalStore(subscribe, isFar, () => false);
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
  return () => {
    removeEventListener("scroll", listener);
    removeEventListener("resize", listener);
  };
}

const isFar = () => scrollY > innerHeight * 2;
