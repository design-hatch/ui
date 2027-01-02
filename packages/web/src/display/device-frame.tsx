import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { mergeClasses } from "../common/lib.ts";

export type DeviceFrameProps = {
  type?: "browser" | "phone";
  /** 浏览器地址栏里写的地址 */
  url?: ReactNode;
  /** 截图或示意界面，铺满中间。照片这类图片写好 alt；用组件拼的示意界面外面套 role="img" 和 inert */
  children: ReactNode;
  /** 定大小，例如 h-130 w-full。手机的大小是固定的 */
  className?: string;
  classNames?: {
    /** 放截图的那一块，例如换一种底色 */
    content?: string;
  };
};

/** 设备框 DeviceFrame：放产品截图，不放照片。一直用重影子，不跟着卡片变轻 */
export function DeviceFrame({
  type = "browser",
  url = "app.example.com",
  children,
  className,
  classNames,
}: DeviceFrameProps) {
  if (type === "phone")
    return (
      // 外框和屏幕的圆角照手机的样子定，主题里没有这两个
      <div
        className={mergeClasses(
          "h-136 w-66 shrink-0 rounded-[44px] ground-ui-raised bg-ui-bg-raised p-2 shadow-ui-lg forced-colors:border",
          className,
        )}
      >
        <div
          className={mergeClasses(
            "relative size-full overflow-hidden rounded-[36px]",
            classNames?.content,
          )}
        >
          {children}
        </div>
      </div>
    );
  return (
    <div
      className={mergeClasses(
        "flex flex-col overflow-hidden rounded-ui-2xl ground-ui-raised bg-ui-bg-raised shadow-ui-lg forced-colors:border",
        className,
      )}
    >
      <div
        aria-hidden
        className="flex h-11 shrink-0 items-center gap-4 bg-ui-bg-sunken px-4 forced-colors:border-b"
      >
        <span className="flex shrink-0 gap-2 *:size-2.5 *:rounded-ui-full *:bg-ui-border-default forced-colors:*:border">
          <span />
          <span />
          <span />
        </span>
        <span className="flex h-7 min-w-0 flex-1 items-center justify-center gap-1 rounded-ui-full bg-ui-bg-surface px-3 text-ui-xs text-ui-text-secondary forced-colors:border">
          <Lock size={12} className="shrink-0" />
          <span className="truncate">{url}</span>
        </span>
        {/* 和左边的三个圆点一样宽，地址才在正中 */}
        <span className="w-11.5 shrink-0" />
      </div>
      <div className={mergeClasses("relative min-h-0 flex-1 overflow-hidden", classNames?.content)}>
        {children}
      </div>
    </div>
  );
}
