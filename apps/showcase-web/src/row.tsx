import type { ReactNode } from "react";

/** 示例里的一行：左边写是什么，右边放几个样子 */
export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 ui-tablet:flex-row ui-tablet:items-center ui-tablet:gap-6">
      <span className="w-24 shrink-0 text-ui-sm text-(--ui-ground-text-secondary)">{label}</span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

/** 白色面板，放只能在白底上看的样子 */
export const White = ({ children }: { children: ReactNode }) => (
  <div className="rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-5 shadow-ui-sm ui-tablet:p-8">
    {children}
  </div>
);

/** 把通栏的组件框在一块里看。固定在顶部的在框里不会跟着页面走 */
export const Framed = ({ children }: { children: ReactNode }) => (
  <div className="isolate overflow-hidden rounded-ui-2xl ground-ui-page bg-ui-bg-page inset-ring inset-ring-ui-border-default">
    {children}
  </div>
);
