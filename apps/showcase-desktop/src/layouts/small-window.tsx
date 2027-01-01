import type { ReactNode } from "react";
import { usePlatform } from "@ui/desktop/platform";
import { TitleBar } from "@ui/desktop/title-bar";
import { WindowFrame, type WindowFrameProps } from "@ui/desktop/window-frame";
import { BrandLogo } from "../components/brand-logo";
import { type Actions, CommandScope } from "./commands";
import { WindowCommands } from "./window-commands";

export type SmallWindowProps = Pick<
  WindowFrameProps,
  "active" | "native" | "onClose" | "onMinimize" | "onControlsMove" | "ref"
> & {
  /** 标题栏里的字。窗口里已经写着大标题的不传 */
  title?: string;
  /**
   * 左边的侧边栏，例如偏好设置的分类。macOS 上圆钮在它顶上，不再有标题栏；
   * Windows 上标题栏还在，title 要传
   */
  sidebar?: ReactNode;
  /** 不包白色的面板，内容自己排，例如欢迎页。有侧边栏时本来就不包 */
  plain?: boolean;
  /** 这个窗口能做的事。关闭和最小化已经接好 */
  actions?: Actions;
  children: ReactNode;
};

/** 小窗口的外框：登录、引导、更新、关于、偏好设置。大小固定，没有菜单栏 */
export function SmallWindow({
  title,
  sidebar,
  plain = sidebar !== undefined,
  actions,
  children,
  ...frame
}: SmallWindowProps) {
  const mac = usePlatform() === "mac";
  return (
    <CommandScope actions={{ close: frame.onClose, minimize: frame.onMinimize, ...actions }}>
      <WindowFrame
        {...frame}
        resizable={false}
        titleBar={
          mac && sidebar ? undefined : (
            <TitleBar title={title} leading={!mac && <BrandLogo type="mark" size={16} />} />
          )
        }
      >
        <WindowCommands />
        {sidebar}
        {plain ? (
          children
        ) : (
          <main className="flex min-w-0 flex-1 flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm forced-colors:outline">
            {children}
          </main>
        )}
      </WindowFrame>
    </CommandScope>
  );
}
