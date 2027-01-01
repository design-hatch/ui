import { Pause, PenLine, Play, Settings } from "lucide-react";
import { Button } from "@ui/desktop/button";
import { IconButton } from "@ui/desktop/icon-button";
import { cx, type IconComponent, thinScroll } from "@ui/desktop/lib";
import { List, ListItem } from "@ui/desktop/list-item";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { floatingWindow } from "./floating-window";

export type SyncedFile = {
  id: string;
  name: string;
  icon: IconComponent;
  /** 传到哪了，或者什么时候传完的 */
  detail: string;
};

export type TrayPanelProps = {
  appName: string;
  /** 正在传几个、一共到百分之几。都传完了不写 */
  uploading?: { count: number; percent: number };
  files: readonly SyncedFile[];
  paused: boolean;
  onPausedChange: (paused: boolean) => void;
  onOpenFile: (file: SyncedFile) => void;
  onOpenMain: () => void;
  onQuickEntry: () => void;
  onSettings: () => void;
};

/** 点托盘图标出来的面板：同步到哪了、最近几个文件。宽 360，高跟着内容 */
export function TrayPanel({
  appName,
  uploading,
  files,
  paused,
  onPausedChange,
  onOpenFile,
  onOpenMain,
  onQuickEntry,
  onSettings,
}: TrayPanelProps) {
  const label = paused
    ? "已暂停同步"
    : uploading
      ? `正在同步 ${uploading.count} 个文件`
      : "都同步好了";
  return (
    <main
      className={cx(
        "flex w-90 flex-col overflow-clip rounded-ui-xl bg-ui-bg-raised ground-ui-raised select-none",
        floatingWindow,
      )}
    >
      <div className="flex h-12 shrink-0 items-center gap-1 pr-3 pl-4">
        <h1 className="min-w-0 flex-1 truncate text-ui-md font-ui-semibold text-ui-text-primary">
          {appName}
        </h1>
        <Button variant="ghost" size="sm" onClick={onOpenMain}>
          打开主窗口
        </Button>
        <IconButton icon={Settings} label="偏好设置" size="sm" onClick={onSettings} />
      </div>
      <div className="px-4 pb-4">
        <ProgressBar
          label={label}
          value={uploading?.percent ?? 100}
          state={paused ? "paused" : uploading ? "running" : "success"}
        />
      </div>
      {files.length > 0 ? (
        <div
          className={cx(
            "max-h-70 overflow-y-auto border-y border-ui-border-default p-2",
            thinScroll,
          )}
        >
          <List label="最近同步的文件">
            {files.map((file) => (
              <ListItem
                key={file.id}
                icon={file.icon}
                title={file.name}
                trailing={file.detail}
                onClick={() => onOpenFile(file)}
              />
            ))}
          </List>
        </div>
      ) : (
        <p className="border-y border-ui-border-default px-4 py-6 text-center text-ui-sm text-ui-text-secondary">
          还没有同步过文件
        </p>
      )}
      <div className="flex gap-2 p-3 *:flex-1">
        <Button variant="secondary" icon={PenLine} onClick={onQuickEntry}>
          快速输入
        </Button>
        <Button
          variant="secondary"
          icon={paused ? Play : Pause}
          onClick={() => onPausedChange(!paused)}
        >
          {paused ? "继续同步" : "暂停同步"}
        </Button>
      </div>
    </main>
  );
}
