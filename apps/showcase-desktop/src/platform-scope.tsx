import { type ReactNode, useLayoutEffect } from "react";
import { PlatformProvider } from "@/components/ui/platform";
import type { Platform } from "./platform";

/** 里面的组件都按这个平台来。没有窗口框时弹层挂在 body 上，所以 html 上也写一份 */
export function PlatformScope({ platform, children }: { platform: Platform; children: ReactNode }) {
  useLayoutEffect(() => {
    document.documentElement.dataset.platform = platform;
  }, [platform]);
  return <PlatformProvider platform={platform}>{children}</PlatformProvider>;
}
