import type { ReactNode } from "react";
import { SimplePage } from "./simple-page";

/** 账号页的外框：平板和桌面放在 440 宽的白色卡片里，手机上没有卡片，直接铺在页面上 */
export const AccountPage = ({
  homeHref = "/",
  children,
}: {
  homeHref?: string;
  children: ReactNode;
}) => (
  <SimplePage homeHref={homeHref}>
    <div className="flex flex-1 flex-col items-center px-4 pt-10 pb-10 ui-tablet:justify-center ui-tablet:pt-2 ui-tablet:pb-22">
      <div className="flex w-full flex-col gap-6 ui-tablet:w-110 ui-tablet:rounded-ui-3xl ground-ui-page ui-tablet:ground-ui-surface ui-tablet:bg-ui-bg-surface ui-tablet:p-10 ui-tablet:shadow-ui-sm">
        {children}
      </div>
    </div>
  </SimplePage>
);

export const AccountTitle = ({
  title,
  description,
}: {
  title: string;
  description?: ReactNode;
}) => (
  <div className="flex flex-col gap-2 wrap-anywhere">
    <h1 className="text-ui-4xl leading-ui-snug font-bold ui-tablet:text-ui-3xl ui-tablet:leading-ui-snug">
      {title}
    </h1>
    {description && <p className="text-ui-lg text-ui-text-secondary">{description}</p>}
  </div>
);

/** 最下面一行：走错了可以换到哪里，例如“还没有账号？免费注册” */
export const AccountSwitch = ({ children }: { children: ReactNode }) => (
  // 链接只有一行字高，点按的范围往外扩到 44
  <p className="flex flex-wrap justify-center gap-x-2 text-ui-md text-ui-text-secondary [&>a]:relative [&>a]:after:absolute [&>a]:after:-inset-x-2 [&>a]:after:-inset-y-3">
    {children}
  </p>
);
