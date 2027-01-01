import { SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { Spinner } from "../feedback/spinner.tsx";

/** 选择面板里没有选项可列时，正中的一句话 */
export const PanelNotice = ({ icon, children }: { icon?: ReactNode; children: string }) => (
  <div className="flex h-22 items-center justify-center gap-2 px-4 text-ui-xs text-ui-text-secondary">
    {icon}
    {children}
  </div>
);

export const PanelLoading = () => (
  <PanelNotice icon={<Spinner tone="neutral" />}>正在加载</PanelNotice>
);

export const PanelNoMatch = ({ children = "没有匹配的选项" }: { children?: string }) => (
  <PanelNotice icon={<SearchX size={20} className="text-ui-text-tertiary" />}>
    {children}
  </PanelNotice>
);
