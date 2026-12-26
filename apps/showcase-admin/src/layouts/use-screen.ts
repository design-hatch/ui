import { useSyncExternalStore } from "react";

/** 手机 768 以下，平板到 1279，再宽是电脑。和 Tailwind 的 md、xl 是同一条线 */
export type Screen = "phone" | "tablet" | "desktop";

const MD = "(width >= 48rem)";
const XL = "(width >= 80rem)";

const read = (): Screen =>
  matchMedia(XL).matches ? "desktop" : matchMedia(MD).matches ? "tablet" : "phone";

function subscribe(listener: () => void) {
  const lines = [matchMedia(MD), matchMedia(XL)];
  for (const line of lines) line.addEventListener("change", listener);
  return () => {
    for (const line of lines) line.removeEventListener("change", listener);
  };
}

/**
 * 现在的窗口有多宽。只在不同宽度要换一套内容时用，例如表格换成卡片；
 * 只是换列数、间距的，用 md:、xl: 写。服务端不知道宽度，按完整布局算
 */
export const useScreen = (): Screen => useSyncExternalStore(subscribe, read, () => "desktop");

/** 手机上的输入框和按钮用 40 高，别处 32 */
export const useControlSize = () => (useScreen() === "phone" ? "lg" : "md");
