import type { ReactNode } from "react";
import { ActionTarget, type Target } from "@ui/admin/action-target";
import { cx, focusOuter } from "@ui/admin/lib";
import { BrandLogo } from "../components/brand-logo";

export type AccountFrameProps = {
  product: string;
  /** 卡片下面的几个链接，例如“服务条款” */
  links: readonly (Target & { label: string })[];
  children: ReactNode;
};

/** 账号页的外框：没有菜单和顶部栏，内容在正中 420 宽的卡片里，窗口矮时整页滚动 */
export const AccountFrame = ({ product, links, children }: AccountFrameProps) => (
  <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-ui-bg-page ground-ui-page p-6">
    <header className="flex items-center gap-3">
      <BrandLogo size={40} />
      <p className="text-ui-2xl font-ui-semibold text-ui-text-primary">{product}</p>
    </header>
    <main className="relative flex w-105 max-w-full flex-col gap-6 rounded-ui-lg bg-ui-bg-surface ground-ui-surface p-8 inset-ring inset-ring-ui-border-default">
      {children}
    </main>
    <footer className="flex gap-4 text-ui-sm text-ui-text-secondary">
      {links.map(({ label, ...target }) => (
        <ActionTarget
          key={label}
          {...target}
          className={cx(
            "rounded-ui-xs transition-colors duration-ui-fast hover:text-ui-text-primary",
            focusOuter,
          )}
        >
          {label}
        </ActionTarget>
      ))}
    </footer>
  </div>
);

export const AccountTitle = ({
  title,
  description,
}: {
  title: string;
  description?: ReactNode;
}) => (
  <div className="flex flex-col gap-1">
    <h1 className="text-ui-3xl font-ui-semibold text-ui-text-primary">{title}</h1>
    {description && <p className="text-ui-md text-ui-text-secondary">{description}</p>}
  </div>
);
