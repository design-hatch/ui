import { ChevronUp, Folder, Globe, LayoutGrid, Mail, Search, Wifi } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { cx, focusInner } from "@ui/desktop/lib";
import { BrandLogo } from "../components/brand-logo";
import { NOW } from "../samples/now";

const APPS = [LayoutGrid, Search, Folder, Globe, Mail];

/** Windows 屏幕底下的任务栏。只有托盘图标能点，别的是示意 */
export function Taskbar({
  tray,
}: {
  /** 点托盘图标展开什么，把 trigger 交给 TrayMenu、Popover */
  tray?: (trigger: ReactElement) => ReactNode;
}) {
  const icon = <BrandLogo type="glyph" />;
  return (
    <div className="absolute inset-x-0 bottom-0 flex h-12 items-center justify-between border-t border-ui-border-subtle bg-ui-bg-surface ground-ui-surface px-4 text-ui-text-secondary select-none">
      <span className="w-40" />
      <div aria-hidden className="flex gap-4">
        {APPS.map((Icon, index) => (
          <Icon key={index} size={20} />
        ))}
      </div>
      <div className="flex w-40 items-center justify-end gap-3 self-stretch">
        <ChevronUp size={16} aria-hidden />
        {tray
          ? tray(
              // 左右多出来的 6 让整条高都好点，看上去图标之间还是隔 12
              <button
                type="button"
                aria-label="应用名"
                className={cx(
                  "-mx-1.5 flex cursor-default items-center self-stretch px-1.5 hover:bg-ui-bg-hover data-popup-open:bg-ui-bg-pressed",
                  focusInner,
                )}
              >
                {icon}
              </button>,
            )
          : icon}
        <Wifi size={16} aria-hidden />
        <span className="text-ui-xs text-ui-text-primary">{NOW.slice(11)}</span>
      </div>
    </div>
  );
}
