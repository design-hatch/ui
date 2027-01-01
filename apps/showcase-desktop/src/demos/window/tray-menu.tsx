import { AppWindow, Pause, Play, Power, RefreshCw, Settings, SquarePen } from "lucide-react";
import { useState } from "react";
import { MenuCheck, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { StatusIcon } from "@ui/desktop/status-icon";
import { TrayMenu } from "@ui/desktop/tray-menu";
import { Row } from "../../row";

function TrayMenuExample({
  offline = false,
  autoFocus = false,
  onClose,
  onPick,
}: {
  offline?: boolean;
  autoFocus?: boolean;
  onClose: () => void;
  onPick: (name: string) => void;
}) {
  const [paused, setPaused] = useState(false);
  const [boot, setBoot] = useState(true);
  const state = offline
    ? ({ tone: "warning", title: "离线", detail: "联网后自动继续" } as const)
    : paused
      ? ({ tone: "info", title: "已暂停同步", detail: "改动先存在这台电脑上" } as const)
      : ({ tone: "success", title: "已同步", detail: "刚刚" } as const);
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
      autoFocus={autoFocus}
      onClose={onClose}
    >
      <MenuItem icon={AppWindow} shortcut="mod+shift+o" onSelect={() => onPick("打开主窗口")}>
        打开主窗口
      </MenuItem>
      <MenuItem icon={SquarePen} shortcut="mod+shift+k" onSelect={() => onPick("快速输入")}>
        快速输入
      </MenuItem>
      {offline ? (
        <MenuItem icon={RefreshCw} onSelect={() => onPick("重新连接")}>
          重新连接
        </MenuItem>
      ) : (
        <MenuItem icon={paused ? Play : Pause} onSelect={() => setPaused(!paused)}>
          {paused ? "继续同步" : "暂停同步"}
        </MenuItem>
      )}
      <MenuDivider />
      <MenuCheck checked={boot} onCheckedChange={setBoot}>
        开机时启动
      </MenuCheck>
      <MenuItem icon={Settings} shortcut="mod+," onSelect={() => onPick("偏好设置")}>
        偏好设置
      </MenuItem>
      <MenuDivider />
      <MenuItem icon={Power} shortcut={{ mac: "mod+q" }} onSelect={() => onPick("退出")}>
        退出
      </MenuItem>
    </TrayMenu>
  );
}

export function TrayMenuDemo() {
  const [last, setLast] = useState("还没选");
  const [shown, setShown] = useState(false);
  return (
    <>
      <Row label="两种状态">
        <div className="flex flex-wrap items-start gap-10">
          <TrayMenuExample onPick={setLast} onClose={() => {}} />
          <TrayMenuExample offline onPick={setLast} onClose={() => {}} />
        </div>
      </Row>
      <span className="text-ui-sm text-ui-text-secondary">刚才选了：{last}</span>
      <Row label="像外壳那样打开">
        <button
          type="button"
          onClick={() => setShown(!shown)}
          className="rounded-ui-md bg-ui-bg-surface ground-ui-surface px-3 py-1.5 text-ui-sm shadow-ui-sm"
        >
          托盘图标
        </button>
        {shown && <TrayMenuExample autoFocus onPick={setLast} onClose={() => setShown(false)} />}
      </Row>
    </>
  );
}
