"use client";

import type { ReactNode } from "react";
import type { SiteFooterProps } from "@/components/ui/site-footer";
import { toast } from "@/components/ui/toast";
import { StatusPage } from "./status-page";
import { NOT_SENT, useSubmit } from "./use-submit";

export type ServerErrorProps = {
  footer: SiteFooterProps;
  illustration: ReactNode;
  /** 错误编号，联系客服时报给对方 */
  code: string;
  /** 再打开一次，好了由外面换成正常的页面。又没成就抛出错误 */
  onRetry: () => Promise<void>;
  homeHref: string;
};

/** 异常 · 服务出错 */
export function ServerError({ footer, illustration, code, onRetry, homeHref }: ServerErrorProps) {
  const { status, submit } = useSubmit(async () => {
    try {
      await onRetry();
    } catch {
      toast.error("还是打不开，请过几分钟再试");
      return NOT_SENT;
    }
  });
  return (
    <StatusPage
      footer={footer}
      type="error"
      illustration={illustration}
      title="页面暂时打不开"
      description={
        <>
          问题出在我们这边，请过几分钟再试。
          <br />
          错误编号 {code}
        </>
      }
      primary={{ label: "重新加载", onClick: () => void submit(), loading: status === "busy" }}
      secondary={{ label: "回到首页", href: homeHref }}
    />
  );
}
