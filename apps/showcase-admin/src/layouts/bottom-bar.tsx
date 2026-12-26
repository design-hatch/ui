import type { ReactNode } from "react";

/**
 * 手机上固定在底部的操作：按钮一样宽，用 size="lg"。放在滚动的那一块下面，不盖住内容，
 * 底部有横条的手机往上让开
 */
export const BottomBar = ({
  note,
  children,
}: {
  /** 按钮上面的一句，读屏也会念。只写要让人马上知道的，例如草稿没有存上 */
  note?: ReactNode;
  children: ReactNode;
}) => (
  <div className="shrink-0 border-t border-ui-border-default px-4 pt-3 pb-[max(--spacing(3),env(safe-area-inset-bottom))]">
    <div role="status">
      {note && <p className="pb-2 text-ui-sm text-ui-text-secondary">{note}</p>}
    </div>
    <div className="flex gap-3 *:flex-1">{children}</div>
  </div>
);
