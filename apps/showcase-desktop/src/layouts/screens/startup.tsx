import { useEffect, useRef, useState } from "react";
import { WindowFrame } from "@/components/ui/window-frame";
import { useWindowActive } from "../../stage/frame";
import type { Screens } from "../names";
import { Splash } from "../splash";
import { Hosts } from "./in-window";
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

// 登记启动_启动画面、启动_欢迎页、启动_首次引导_1、启动_首次引导_3
export default {
  启动_启动画面: SplashScreen,
} satisfies Screens;
