import type { ReactNode } from "react";

/** 示例里的一行：左边写是什么，右边放几个样子 */
export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-6">
      <span className="w-24 shrink-0 pt-1.5 text-ui-sm text-ui-text-secondary">{label}</span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
