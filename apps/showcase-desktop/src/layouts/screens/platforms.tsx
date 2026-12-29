import { useEffect, useState } from "react";
import { usePlatform } from "@/components/ui/platform";
import { DesktopBackdrop } from "../../stage/desktop-backdrop";
import { useFrameCommands } from "../../stage/frame";
import { WindowView } from "../../stage/window-view";
import type { Screens } from "../names";
import { PlatformCompare } from "./platform-compare";

/** 窗口多大、放在桌面的哪里，照画板 */
const PLACES = {
  mac: { size: { width: 992, height: 600 }, place: "top-14" },
  windows: { size: { width: 992, height: 616 }, place: "top-9" },
};

/**
 * 桌面上放一个真的窗口，里面是“主窗口_双栏”，显示侧边栏那个菜单开着。
 * macOS 的菜单在窗口外面，点了由台子传进去；Windows 的就在窗口里，等它画好以后替人按一下 Alt+V
 */
function InboxOnDesktop() {
  const platform = usePlatform();
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const ready = useFrameCommands(frame) !== null;
  useEffect(() => {
    if (!ready || platform !== "windows") return;
    const next = requestAnimationFrame(() =>
      frame?.contentWindow?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "v", code: "KeyV", altKey: true }),
      ),
    );
    return () => cancelAnimationFrame(next);
  }, [ready, platform, frame]);
  const { size, place } = PLACES[platform];
  return (
    <DesktopBackdrop frame={frame} openMenu="显示" bare={platform === "windows"}>
      <div className={`absolute left-14 ${place}`}>
        <WindowView frameRef={setFrame} name="主窗口_双栏" size={size} platform={platform} />
      </div>
    </DesktopBackdrop>
  );
}

export default {
  系统差异_macOS: InboxOnDesktop,
  系统差异_Windows: InboxOnDesktop,
  系统差异_对照: PlatformCompare,
} satisfies Screens;
