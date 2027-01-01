import type { ReactNode } from "react";

/**
 * H5：在手机浏览器和聊天软件里打开的单页，一页只做一件事，没有导航和页脚。
 * 只有手机一种排法，电脑上打开时收在中间
 */
export const H5Page = ({ children }: { children: ReactNode }) => (
  <main
    id="main"
    tabIndex={-1}
    className="mx-auto flex min-h-dvh w-full max-w-120 flex-col outline-none"
  >
    {children}
  </main>
);

/** H5 只有一个整页状态时，放在正中间 */
export const H5Middle = ({ children }: { children: ReactNode }) => (
  <H5Page>
    <div className="flex flex-1 flex-col justify-center px-4 py-10">{children}</div>
  </H5Page>
);

/**
 * 底部操作栏：一直停在底部，放这一页要做的那一件事。放在 H5Page 的最后。
 * global.css 里按 data-bottom-bar 留出它的高度，正在写的字、用键盘移到的地方才不会停在它下面
 */
export const BottomBar = ({ children }: { children: ReactNode }) => (
  <div
    data-bottom-bar
    className="sticky bottom-0 z-10 flex items-center gap-4 border-t border-ui-border-subtle ground-ui-raised bg-ui-bg-raised px-4 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]"
  >
    {children}
  </div>
);
