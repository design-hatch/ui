import type { ReactNode } from "react";
import { IconSlot } from "../parts/icon-slot.tsx";
import { cx, focusEdge, layer, layerHover } from "../common/lib.ts";
import { NavLink, type NavLinkProps } from "../common/nav-link.tsx";

export type DownloadButtonProps = Omit<NavLinkProps, "className" | "style" | "children"> & {
  /** 写好的设备图形，例如 <Laptop />。应用商店的官方徽章有自己的使用规则，由项目另外放，不放进来 */
  icon: ReactNode;
  /** 给哪种设备用，例如“Windows” */
  platform: string;
  /** 版本要求，例如“Windows 10 及以上” */
  requirement?: ReactNode;
  /** 只用来排布，例如 w-60 */
  className?: string;
};

/**
 * 下载按钮 DownloadButton：宽度占满外面的格子。电脑上放全部平台，当前系统的排第一个；手机上只放手机版。
 * 是什么系统由项目在服务端判断好再排，在浏览器里判断，页面打开后按钮会换位置。
 * 安装包放在站内时要写 download，例如 href="/files/app.dmg" download，不写会当成页面打开
 */
export function DownloadButton({
  icon,
  platform,
  requirement,
  className,
  ...rest
}: DownloadButtonProps) {
  return (
    <NavLink
      {...rest}
      className={cx(
        "flex min-h-17 min-w-0 items-center gap-3 rounded-ui-2xl ground-ui-raised bg-ui-bg-raised px-5 py-3 text-ui-text-primary shadow-ui-sm transition-shadow duration-ui-fast hover:shadow-ui-md forced-colors:border",
        layer,
        layerHover,
        focusEdge,
        // 浏览器给链接的描边默认留 1 的空
        "focus-visible:outline-offset-0",
        className,
      )}
    >
      <IconSlot size={28}>{icon}</IconSlot>
      <span className="flex min-w-0 flex-col wrap-anywhere">
        <span className="text-ui-lg font-ui-semibold">
          <span className="sr-only">下载 </span>
          {platform}
        </span>
        {requirement && <span className="text-ui-sm text-ui-text-secondary">{requirement}</span>}
      </span>
    </NavLink>
  );
}
