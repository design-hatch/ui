import type { ReactNode } from "react";
import { useWindowParts } from "./window-parts";

/**
 * 窗口右边的一列：标题行、横幅、内容卡片，间隔都是 12。只有卡片里的内容滚动，
 * 标题行、表头和状态栏一直看得见
 */
export function ContentColumn({
  toolbar,
  banner,
  status,
  plain = false,
  children,
}: {
  /** Toolbar；选中几项以后换成 SelectionToolbar */
  toolbar: ReactNode;
  /** 放在标题行和内容中间，例如离线 */
  banner?: ReactNode;
  /** 卡片最下面的 StatusBar。首次加载、整块提示时不放；在“显示状态栏”里关掉时也不画 */
  status?: ReactNode;
  /** 不套白卡片：聊天、照片和画布直接放在窗口底色上 */
  plain?: boolean;
  children: ReactNode;
}) {
  const { statusBar, notice } = useWindowParts();
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-3">
      {toolbar}
      {banner || notice}
      {plain ? (
        children
      ) : (
        <section className="flex min-h-0 flex-1 flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm forced-colors:outline">
          {children}
          {statusBar.shown && status}
        </section>
      )}
    </main>
  );
}
