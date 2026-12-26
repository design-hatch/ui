"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShareGuide } from "@/components/ui/share-guide";
import { toast } from "@/components/ui/toast";

export type ShareButtonProps = {
  /** 分享出去的标题和地址，地址可以是 /open-day 这样的 */
  title: string;
  href: string;
  /** 在聊天软件里打开。那里调不起系统的分享，换成指向右上角菜单的引导。服务端看 User-Agent 就知道 */
  inChat?: boolean;
};

/** 分享给朋友：打开系统的分享，没有的浏览器里复制链接 */
export function ShareButton({ title, href, inChat = false }: ShareButtonProps) {
  const [guide, setGuide] = useState(false);
  const share = async () => {
    if (inChat) return setGuide(true);
    const { href: url } = new URL(href, location.href);
    if ("share" in navigator) {
      try {
        return await navigator.share({ title, url });
      } catch (error) {
        // 自己取消的不用管，别的原因没分享成，接着复制链接
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("链接已复制，可以发给朋友了");
    } catch {
      toast.error("没有复制成功，请从地址栏里复制");
    }
  };
  return (
    <>
      <Button variant="elevated" onClick={share}>
        分享给朋友
      </Button>
      <ShareGuide open={guide} onOpenChange={setGuide} />
    </>
  );
}
