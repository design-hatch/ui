import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/lib";
import { usePlatform } from "@/components/ui/platform";
import { toast } from "@/components/ui/toast";
import {
  DRAFT,
  NOTE,
  PLACES,
  SYNCED_FILES,
  TIMER_TASK,
  UPLOADING,
} from "../../samples/canvas-tray";
import { fakeRequest } from "../../samples/fake-request";
import { OtherApp } from "../../stage/other-app";
import type { Countdown } from "../countdown";
import { FocusTimer } from "../focus-timer";
import type { Screens } from "../names";
import { QuickEntry } from "../quick-entry";
import { StickyNote } from "../sticky-note";
import { AppTrayMenu } from "../tray-menu";
import { TrayPanel } from "../tray-panel";
import { useHere } from "../use-here";
import { useKept } from "../use-kept";
import { useRemembered } from "../use-remembered";
import { Floating } from "./floating";
import { needsShell, notYet } from "./in-window";
import { Dismissable, TrayDesktop } from "./tray-desktop";
import { useGo } from "./use-go";

const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";

/** macOS 从屏幕顶上的图标往下展开，Windows 从右下角往上 */
function TrayMenuScreen() {
  const go = useGo();
  const mac = usePlatform() === "mac";
  const [open, setOpen] = useState(true);
  const [paused, setPaused] = useKept("paused", false);
  const [openAtLogin, setOpenAtLogin] = useRemembered("open-at-login", true, isBoolean);
  return (
    <TrayDesktop
      attached
      open={open}
      onOpenChange={setOpen}
      behind={<OtherApp className="absolute top-22 left-12 h-90 w-140" />}
    >
      <h1 className="sr-only">托盘菜单</h1>
      {open && (
        <div className={mac ? "absolute top-8.5 right-12.75" : "absolute right-4 bottom-15"}>
          <AppTrayMenu
            status={paused ? "paused" : "synced"}
            onPausedChange={setPaused}
            onReconnect={notYet}
            openAtLogin={openAtLogin}
            onOpenAtLoginChange={setOpenAtLogin}
            onOpenMain={() => go("主窗口_双栏")}
            onQuickEntry={() => go("小窗口_快速输入")}
            onSettings={() => go("偏好设置_常规")}
            onQuit={needsShell}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </TrayDesktop>
  );
}

function TrayPanelScreen() {
  const go = useGo();
  const mac = usePlatform() === "mac";
  const [open, setOpen] = useState(true);
  const [paused, setPaused] = useKept("paused", false);
  return (
    <TrayDesktop attached open={open} onOpenChange={setOpen}>
      {open ? (
        <Dismissable
          className={mac ? "top-10.25 right-4" : "right-4 bottom-15"}
          onClose={() => setOpen(false)}
        >
          <TrayPanel
            appName="应用名"
            uploading={UPLOADING}
            files={SYNCED_FILES}
            paused={paused}
            onPausedChange={setPaused}
            onOpenFile={notYet}
            onOpenMain={() => go("主窗口_双栏")}
            onQuickEntry={() => go("小窗口_快速输入")}
            onSettings={() => go("偏好设置_常规")}
          />
        </Dismissable>
      ) : (
        <h1 className="sr-only">托盘面板</h1>
      )}
    </TrayDesktop>
  );
}

const MINUTE = 60_000;

/** 便签和计时条。点托盘图标一起藏起来、再出来 */
function FloatingScreen() {
  const go = useGo();
  const mac = usePlatform() === "mac";
  const [note, setNote] = useKept("note", NOTE);
  const [pinned, setPinned] = useKept("pinned", true);
  const [time, setTime] = useKept<Countdown>("time", () => ({
    endsAt: Date.now() + 24 * MINUTE + 18_000,
  }));
  const [shown, setShown] = useKept("shown", { note: true, timer: true });
  return (
    <TrayDesktop
      open={shown.note || shown.timer}
      onOpenChange={(open) => setShown({ note: open, timer: open })}
      behind={<OtherApp className="absolute top-16 left-10 h-98 w-150" />}
    >
      <h1 className="sr-only">悬浮窗</h1>
      {shown.note && (
        <Floating name="note" place={{ x: 540, y: 72 }}>
          <StickyNote
            text={note}
            onTextChange={setNote}
            pinned={pinned}
            onPinnedChange={setPinned}
            onClose={() => setShown((now) => ({ ...now, note: false }))}
          />
        </Floating>
      )}
      {shown.timer && (
        // Windows 上画板那个位置会压住任务栏
        <Floating name="timer" place={{ x: 488, y: mac ? 416 : 398 }}>
          <FocusTimer
            task={TIMER_TASK}
            time={time}
            onTimeChange={setTime}
            onEnd={() => {
              setShown((now) => ({ ...now, timer: false }));
              setTime({ left: 25 * MINUTE });
            }}
            onOpenMain={() => go("主窗口_双栏")}
          />
        </Floating>
      )}
    </TrayDesktop>
  );
}

/** 存好就收起，点托盘图标再打开。没写完的下次还在 */
function QuickEntryScreen() {
  const mac = usePlatform() === "mac";
  const [open, setOpen] = useState(true);
  const [text, setText] = useKept("text", DRAFT);
  const [place, setPlace] = useKept("place", "inbox");
  const [saving, setSaving] = useKept("saving", false);
  const [error, setError] = useKept<string | undefined>("error", undefined);
  const here = useHere();
  const shown = useRef(open);
  useLayoutEffect(() => {
    shown.current = open;
  });
  const save = async () => {
    setSaving(true);
    setError(undefined);
    const reason = await fakeRequest();
    setSaving(false);
    if (reason) {
      setError(`没有保存：${reason}`);
      // 等的时候已经收起、去了别的屏：红字看不到，字还在草稿里
      if (!shown.current || !here.current) toast.error(`没有保存：${reason}，内容还在快速输入里`);
      throw new Error(reason);
    }
    setText("");
    setOpen(false);
    toast.success(`已存到“${PLACES.find(({ value }) => value === place)?.label}”`);
  };
  return (
    <TrayDesktop
      open={open}
      onOpenChange={setOpen}
      // Windows 上画板那个高度正好顶到任务栏
      behind={<OtherApp className={cx("absolute top-18 left-22 w-160", mac ? "h-100" : "h-95")} />}
    >
      {open ? (
        <Dismissable className="top-44 left-32" onClose={() => setOpen(false)}>
          <QuickEntry
            text={text}
            onTextChange={(next) => {
              setText(next);
              setError(undefined);
            }}
            places={PLACES}
            place={place}
            onPlaceChange={setPlace}
            onSave={save}
            saving={saving}
            error={error}
            onMore={notYet}
          />
        </Dismissable>
      ) : (
        <h1 className="sr-only">快速输入</h1>
      )}
    </TrayDesktop>
  );
}

export default {
  小窗口_托盘菜单: TrayMenuScreen,
  小窗口_托盘面板: TrayPanelScreen,
  小窗口_悬浮窗: FloatingScreen,
  小窗口_快速输入: QuickEntryScreen,
} satisfies Screens;
