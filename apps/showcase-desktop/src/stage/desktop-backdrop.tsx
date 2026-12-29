import type { ReactNode, Ref } from "react";
import { usePlatform } from "@/components/ui/platform";
import { SystemBar, type SystemBarProps } from "./system-bar";
import { Taskbar } from "./taskbar";

/**
 * 桌面：macOS 上面是菜单栏，Windows 下面是任务栏。窗口用 absolute 放在里面，位置照画板写。
 * 只在展示应用里有，真的应用里由系统画
 */
export function DesktopBackdrop({
  ref,
  bare = false,
  children,
  ...bar
}: SystemBarProps & {
  ref?: Ref<HTMLDivElement>;
  /** 只要底色，不画菜单栏和任务栏 */
  bare?: boolean;
  children: ReactNode;
}) {
  const mac = usePlatform() === "mac";
  return (
    <div ref={ref} className="relative h-full overflow-clip bg-ui-bg-sunken">
      {children}
      {!bare && (mac ? <SystemBar {...bar} /> : <Taskbar tray={bar.tray} />)}
    </div>
  );
}
