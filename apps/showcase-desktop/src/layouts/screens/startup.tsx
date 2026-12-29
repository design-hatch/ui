import { FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { WindowFrame } from "@/components/ui/window-frame";
import deskNotebook from "../../assets/photos/desk-notebook.jpg";
import { NOW } from "../../samples/now";
import { RECENT } from "../../samples/windows-recent";
import { VERSION } from "../../samples/windows-release";
import { useWindowActive } from "../../stage/frame";
import { setAppearance, useAppearance } from "../../theme";
import { Guide } from "../guide";
import { guidePages } from "../guide-pages";
import type { Screens } from "../names";
import { pickFile } from "../pick-file";
import { Splash } from "../splash";
import { useKept } from "../use-kept";
import { useRemembered } from "../use-remembered";
import { Welcome } from "../welcome";
import { InSmallWindow } from "./in-small-window";
import { Hosts, notYet } from "./in-window";
import { useOpenAtLogin } from "./preference-store";
import { useGo } from "./use-go";

/** 一直没读完，10 秒后出现“重试”；点了重试，2 秒后打开主窗口 */
function SplashScreen() {
  const go = useGo();
  const active = useWindowActive();
  const [retried, setRetried] = useState(false);
  const latest = useRef(go);
  useEffect(() => {
    latest.current = go;
  });
  useEffect(() => {
    if (!retried) return;
    const timer = setTimeout(() => latest.current("主窗口_双栏"), 2000);
    return () => clearTimeout(timer);
  }, [retried]);
  return (
    <WindowFrame active={active} resizable={false}>
      <Splash name="应用名" onRetry={() => setRetried(true)} />
      <Hosts />
    </WindowFrame>
  );
}

const isBoolean = (value: unknown) => typeof value === "boolean";

function WelcomeScreen() {
  const go = useGo();
  const [recent, setRecent] = useKept("recent", RECENT);
  const [showOnStart, setShowOnStart] = useRemembered("welcome-on-start", true, isBoolean);
  const create = () => go("编辑器_文档");
  const openFile = async () => {
    if (await pickFile()) go("主窗口_双栏");
  };
  return (
    <InSmallWindow title="欢迎" plain actions={{ new: create, open: () => void openFile() }}>
      <Welcome
        name="应用名"
        version={VERSION}
        recent={recent}
        now={NOW}
        onNew={create}
        onOpenFile={() => void openFile()}
        onTemplate={notYet}
        onOpen={() => go("主窗口_双栏")}
        onLocate={(id) =>
          void pickFile().then((file) => {
            if (!file) return;
            setRecent((all) =>
              all.map((one) => (one.id === id ? { ...one, icon: FileText, missing: false } : one)),
            );
            toast.success("已经换成新的位置");
          })
        }
        onForget={(ids) => setRecent((all) => all.filter(({ id }) => !ids.includes(id)))}
        showOnStart={showOnStart}
        onShowOnStartChange={setShowOnStart}
      />
    </InSmallWindow>
  );
}

/** 三页在一个窗口里翻，start 是从目录打开时停在第几页 */
const guideFrom = (start: number) =>
  function GuideScreen() {
    const go = useGo();
    const [at, setAt] = useKept("page", start);
    const [autoStart, setAutoStart] = useOpenAtLogin();
    const appearance = useAppearance();
    return (
      <InSmallWindow>
        <Guide
          pages={guidePages({
            photo: deskNotebook,
            appearance,
            onAppearanceChange: setAppearance,
            autoStart,
            onAutoStartChange: setAutoStart,
          })}
          at={at}
          onAtChange={setAt}
          onDone={() => go("主窗口_双栏")}
        />
      </InSmallWindow>
    );
  };

// 登记启动_启动画面、启动_欢迎页、启动_首次引导_1、启动_首次引导_3
export default {
  启动_启动画面: SplashScreen,
  启动_欢迎页: WelcomeScreen,
  启动_首次引导_1: guideFrom(0),
  启动_首次引导_3: guideFrom(2),
} satisfies Screens;
