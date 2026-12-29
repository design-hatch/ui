import { useState } from "react";
import { type Platform, PlatformProvider } from "@/components/ui/platform";
import { WindowControls } from "@/components/ui/window-controls";
import { Row } from "../../row";

const WINDOW_CONTROLS_PLATFORMS: [Platform, string][] = [
  ["mac", "macOS"],
  ["windows", "Windows"],
];

export function WindowControlsDemo() {
  const [maximized, setMaximized] = useState(false);
  const [last, setLast] = useState("还没点");
  const actions = {
    onClose: () => setLast("关闭"),
    onMinimize: () => setLast("最小化"),
  };
  return (
    <>
      {WINDOW_CONTROLS_PLATFORMS.map(([platform, name]) => (
        <PlatformProvider key={platform} platform={platform}>
          <Row label={name}>
            <WindowControls
              className="min-h-8"
              {...actions}
              onMaximizedChange={() => setLast("缩放")}
            />
          </Row>
          <Row label="失去焦点">
            <div data-window-inactive="">
              <WindowControls
                className="min-h-8"
                {...actions}
                onMaximizedChange={() => setLast("缩放")}
              />
            </div>
          </Row>
          <Row label="大小固定">
            <WindowControls className="min-h-8" resizable={false} {...actions} />
          </Row>
        </PlatformProvider>
      ))}
      <PlatformProvider platform="windows">
        <Row label="已最大化">
          <WindowControls maximized {...actions} onMaximizedChange={() => setLast("还原")} />
        </Row>
        <Row label="能点">
          <WindowControls maximized={maximized} {...actions} onMaximizedChange={setMaximized} />
          <span className="text-ui-sm text-ui-text-secondary">
            {maximized ? "已最大化" : "没有最大化"}，刚才点了：{last}
          </span>
        </Row>
      </PlatformProvider>
    </>
  );
}
