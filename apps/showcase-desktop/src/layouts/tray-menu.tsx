import { AppWindow, Pause, Play, Power, RefreshCw, Settings, SquarePen } from "lucide-react";
import { MenuCheck, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import type { Shortcut } from "@/components/ui/shortcut";
import { TrayMenu } from "@/components/ui/tray-menu";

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
  return (
    <TrayMenu {...STATES[status]} onClose={onClose}>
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
