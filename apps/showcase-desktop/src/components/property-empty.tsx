import { MousePointerClick } from "lucide-react";
import type { ReactNode } from "react";

export type PropertyEmptyProps = { children?: ReactNode };

/** 没有选中 PropertyEmpty：属性面板里什么都没选中时，代替那几组属性 */
export const PropertyEmpty = ({ children = "选中内容后在这里修改" }: PropertyEmptyProps) => (
  <div className="flex min-h-50 flex-col items-center justify-center gap-2 px-4 text-center">
    <MousePointerClick size={24} className="text-ui-text-tertiary" />
    <div className="text-ui-xs text-ui-text-secondary">{children}</div>
  </div>
);
