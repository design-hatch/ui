import type { ReactNode } from "react";
import { Avatar } from "@ui/web/avatar";
import { Button } from "@ui/web/button";
import { BottomBar, H5Page } from "./h5-page";
import { OpenShareGuide } from "./open-share-guide";

export type SharedDocProps = {
  /** 谁分享的，什么时候 */
  sharer: { name: string; time: string };
  title: string;
  /** 正在编辑的人 */
  editors: readonly string[];
  /** 文档开头的内容，只看不改 */
  children: ReactNode;
  /** 打开应用的链接。没装应用时进入下载页，由这个链接自己判断 */
  openHref: string;
  /** 打开时先叠一层转发的引导，只在聊天软件里用 */
  shareGuide?: boolean;
};

/** H5 · 分享落地页：先看到是谁分享的、写了什么，再决定要不要打开应用 */
export const SharedDoc = ({
  sharer,
  title,
  editors,
  children,
  openHref,
  shareGuide = false,
}: SharedDocProps) => (
  <H5Page>
    <div className="flex flex-1 flex-col gap-6 px-4 pt-8">
      <div className="flex items-center gap-3">
        <Avatar name={sharer.name} />
        <div className="flex min-w-0 flex-col wrap-anywhere">
          <p className="text-ui-lg font-semibold">{sharer.name} 分享给你一份文档</p>
          <p className="text-ui-md text-ui-text-secondary">{sharer.time}</p>
        </div>
      </div>
      <article className="flex flex-1 flex-col gap-4 rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-6 shadow-ui-sm">
        <h1 className="text-ui-3xl leading-ui-snug font-bold wrap-anywhere">{title}</h1>
        <div className="flex items-center gap-2 text-ui-sm text-ui-text-secondary">
          {editors.slice(0, 3).map((name) => (
            <Avatar key={name} name={name} size="sm" />
          ))}
          {editors.length} 人在编辑
        </div>
        {children}
      </article>
    </div>
    <BottomBar>
      <Button href={openHref} className="flex-1">
        打开应用，一起编辑
      </Button>
    </BottomBar>
    {shareGuide && <OpenShareGuide />}
  </H5Page>
);
