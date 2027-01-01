"use client";

import { type ReactNode, useTransition } from "react";
import { Button } from "@ui/web/button";
import type { SiteFooterProps } from "../components/site-footer";
import { toast } from "@ui/web/toast";
import { StatusPage } from "./status-page";

export type ServerErrorProps = {
  footer: SiteFooterProps;
  illustration: ReactNode;
  /** 错误编号，联系客服时报给对方 */
  code: string;
  /**
   * 再打开一次，好了由外面换成正常的页面。又没成就抛出错误，会提示一声。
   * Next.js 的 error.tsx 把收到的 retry 直接传进来
   */
  onRetry: () => void | Promise<void>;
  homeHref: string;
};

/** 异常 · 服务出错 */
export function ServerError({ footer, illustration, code, onRetry, homeHref }: ServerErrorProps) {
  // 新的页面画出来以前一直转着
  const [busy, start] = useTransition();
  const retry = () =>
    start(async () => {
      try {
        await onRetry();
      } catch {
        // 页面和刚才一样，不说一声看不出来又试过了
        toast.error("还是打不开，请过几分钟再试");
      }
    });
  return (
    <StatusPage
      footer={footer}
      tone="error"
      illustration={illustration}
      title="页面暂时打不开"
      message={
        <>
          问题出在我们这边，请过几分钟再试。
          <br />
          错误编号 {code}
        </>
      }
      actions={
        <>
          <Button loading={busy} onClick={retry}>
            重新加载
          </Button>
          <Button variant="secondary" href={homeHref}>
            回到首页
          </Button>
        </>
      }
    />
  );
}
