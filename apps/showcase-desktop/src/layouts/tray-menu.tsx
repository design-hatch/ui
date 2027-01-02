import { AppWindow, Pause, Play, Power, RefreshCw, Settings, SquarePen } from "lucide-react";
import { MenuCheck, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import type { Shortcut } from "@ui/desktop/shortcut";
import { StatusIcon } from "@ui/desktop/status-icon";
import { TrayMenu } from "@ui/desktop/tray-menu";

export type SyncStatus = "synced" | "paused" | "offline";

const STATES = {
  synced: { tone: "success", title: "已同步", detail: "刚刚" },
  paused: { tone: "info", title: "已暂停同步", detail: "改动先存在这台电脑上" },
  offline: { tone: "warning", title: "离线", detail: "联网后自动继续" },
} as const;

export type AppTrayMenuProps = {
  status: SyncStatus;
  onPausedChange: (paused: boolean) => void;
  onReconnect: () => void;
  openAtLogin: boolean;
  onOpenAtLoginChange: (open: boolean) => void;
  onOpenMain: () => void;
  onQuickEntry: () => void;
  onSettings: () => void;
  onQuit: () => void;
  onClose: () => void;
  /** 打开主窗口、快速输入的全局快捷键，能在偏好设置里改，这里只写出来 */
  keys: { main?: Shortcut; entry?: Shortcut };
};

/** 点托盘图标出来的菜单。大小跟着内容，放在屏幕哪里由外面定 */
export function AppTrayMenu({
  status,
  onPausedChange,
  onReconnect,
  openAtLogin,
  onOpenAtLoginChange,
  onOpenMain,
  onQuickEntry,
  onSettings,
  onQuit,
  onClose,
  keys,
}: AppTrayMenuProps) {
  const paused = status === "paused";
  const state = STATES[status];
  return (
    <TrayMenu
      header={
        <>
          <StatusIcon tone={state.tone} size={20} />
          <span className="flex min-w-0 flex-col">
            <span className="font-ui-semibold wrap-anywhere">{state.title}</span>
            <span className="text-ui-xs wrap-anywhere text-ui-text-secondary">{state.detail}</span>
          </span>
        </>
      }
      onClose={onClose}
    >
      <MenuItem icon={AppWindow} shortcut={keys.main} onSelect={onOpenMain}>
        打开主窗口
      </MenuItem>
      <MenuItem icon={SquarePen} shortcut={keys.entry} onSelect={onQuickEntry}>
        快速输入
      </MenuItem>
      {status === "offline" ? (
        <MenuItem icon={RefreshCw} onSelect={onReconnect}>
          重新连接
        </MenuItem>
      ) : (
        <MenuItem icon={paused ? Play : Pause} onSelect={() => onPausedChange(!paused)}>
          {paused ? "继续同步" : "暂停同步"}
        </MenuItem>
      )}
      <MenuDivider />
      <MenuCheck checked={openAtLogin} onCheckedChange={onOpenAtLoginChange}>
        开机时启动
      </MenuCheck>
      <MenuItem icon={Settings} shortcut="mod+," onSelect={onSettings}>
        偏好设置
      </MenuItem>
      <MenuDivider />
      <MenuItem icon={Power} shortcut={{ mac: "mod+q" }} onSelect={onQuit}>
        退出
      </MenuItem>
    </TrayMenu>
  );
}
