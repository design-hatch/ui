import { useEffect, useLayoutEffect, useRef } from "react";
import { tabStopIn } from "@/components/ui/focus-return";

/** 换屏时从哪个窗口走的，焦点在它的哪一块 */
let left: { window: HTMLElement; part: "sidebar" | "main" } | undefined;

/** 停在一整块上，接着按 Tab 是它里面的第一个。不直接停到第一个按钮：还按着的回车会马上按到它 */
function landOn(box: HTMLElement) {
  box.tabIndex = -1;
  box.style.outline = "none";
  box.focus({ preventScroll: true });
  // 只借用这一下，不然以后点空白处也会停到它上面
  box.addEventListener("blur", () => box.removeAttribute("tabindex"), { once: true });
}

/**
 * 真的应用里换一页时外框不动，焦点还在侧边栏那一项上。展示应用每一屏是一个新的窗口，
 * 所以走的时候记下，到了新的一屏再放回同一块。返回的写在窗口框的 ref 上
 */
export function useFocusAcrossScreens() {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = frame.current;
    // 要在这里看：里面的侧边栏也跟着被拿掉，它会先把焦点挪走
    return () => {
      const { activeElement: at, body } = document;
      if (!root || !at) return;
      // 停在窗口外面的，例如展示应用自己的按钮，不动它。哪里都没停的当作在内容里
      if (at !== body && !root.contains(at)) return;
      const inSidebar = at.closest("[data-item], nav [role=tree]") !== null;
      left = { window: root, part: inSidebar ? "sidebar" : "main" };
    };
  }, []);
  useEffect(() => {
    const root = frame.current;
    const from = left;
    left = undefined;
    // 严格模式会假装拿掉一次又放回来，那不是换屏
    if (!root || !from || from.window === root) return;
    // 新的一屏自己安排了光标停在哪的，不动
    if (document.activeElement !== document.body) return;
    const main = root.querySelector<HTMLElement>("main");
    // 去的那一屏侧边栏里可能是文件树，可能没有侧边栏，也可能没有列表
    const stop =
      (from.part === "sidebar" &&
        (root.querySelector<HTMLElement>("[data-item][aria-current]") ??
          tabStopIn(root.querySelector("nav [role=tree]")))) ||
      tabStopIn(main);
    if (stop) stop.focus();
    else landOn(main ?? root);
  }, []);
  return frame;
}
