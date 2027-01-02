import type { ReactNode } from "react";
import { BrandLogo } from "../components/brand-logo";

/** 小窗口最上面：应用图标、这个窗口要说的事，下面一行说明。更新和恢复用 */
export function WindowHeading({
  title,
  children,
}: {
  title: string;
  /** 说明 */
  children: ReactNode;
}) {
  return (
    <div className="flex shrink-0 items-center gap-4">
      <BrandLogo size={48} />
      {/* 下载完、出错时标题和说明会换，读屏跟着念 */}
      <div aria-live="polite" className="flex min-w-0 flex-1 flex-col gap-1">
        <h1 className="text-ui-xl leading-ui-tight font-ui-bold wrap-anywhere">{title}</h1>
        <p className="text-ui-sm wrap-anywhere text-ui-text-secondary">{children}</p>
      </div>
    </div>
  );
}
