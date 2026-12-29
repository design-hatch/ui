import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CommandId, CommandStates } from "../layouts/commands";
import type { ScreenName } from "../layouts/names";

// 台子和框里的页面怎么通消息。两边同一个来源，页面直接碰得到装着自己的 iframe：
// 平台、外观、是不是全屏这些现在的样子写在 iframe 的属性上；换了哪一屏、点了哪个菜单用事件传，也发在 iframe 上。
// 单独打开 /layout/… 时没有框，照样能用，只是没有人听。

type FrameEvents = {
  /** 页面告诉外面：现在是哪一屏 */
  "showcase-screen": ScreenName;
  /** 页面告诉外面：各条命令打没打勾、能不能用 */
  "showcase-commands": CommandStates;
  /** 外面告诉页面：菜单栏里点了哪一条 */
  "showcase-run": CommandId;
};

type FrameAttribute =
  | "data-platform"
  | "data-appearance"
  | "data-full-screen"
  /** 屏幕顶上的菜单栏展开着，焦点在菜单里 */
  | "data-menu-open";

/** 装着这一页的框，单独打开时是 null */
const ownFrame = () => (typeof window === "undefined" ? null : window.frameElement);

export function tellFrame<Name extends keyof FrameEvents>(
  frame: Element | null,
  name: Name,
  detail: FrameEvents[Name],
) {
  frame?.dispatchEvent(new CustomEvent(name, { detail }));
}

export function listenFrame<Name extends keyof FrameEvents>(
  frame: Element | null,
  name: Name,
  listener: (detail: FrameEvents[Name]) => void,
) {
  const run = (event: Event) => listener((event as CustomEvent<FrameEvents[Name]>).detail);
  frame?.addEventListener(name, run);
  return () => frame?.removeEventListener(name, run);
}

/** 框里各条命令现在的样子，还没报来时是 null。菜单栏在框外面，照着它打勾、置灰 */
export function useFrameCommands(frame: Element | null): CommandStates | null {
  const [states, setStates] = useState<CommandStates | null>(null);
  useEffect(() => listenFrame(frame, "showcase-commands", setStates), [frame]);
  return states;
}

// 下面的给框里的页面用

/** 是不是在台子的框里 */
export const isFramed = () => ownFrame() !== null;

/** 框上写着什么。没有框、没写时是 null */
export const frameAttribute = (name: FrameAttribute) => ownFrame()?.getAttribute(name) ?? null;

/** 框上的这一项变了告诉谁 */
export function watchFrame(name: FrameAttribute, listener: () => void) {
  const observer = new MutationObserver(listener);
  const frame = ownFrame();
  if (frame) observer.observe(frame, { attributeFilter: [name] });
  return () => observer.disconnect();
}

const watchFullScreen = (listener: () => void) => watchFrame("data-full-screen", listener);

/** 窗口现在是不是全屏。以后真的外壳里由外壳告诉页面，这里由台子告诉 */
export const useFullScreen = () =>
  useSyncExternalStore(
    watchFullScreen,
    () => frameAttribute("data-full-screen") !== null,
    () => false,
  );

const watchMenu = (listener: () => void) => watchFrame("data-menu-open", listener);

/** 传给 WindowFrame 的 active。菜单栏展开时焦点在菜单里，窗口还算有焦点；别的时候让它自己看 */
export const useWindowActive = (): true | undefined =>
  useSyncExternalStore(
    watchMenu,
    () => frameAttribute("data-menu-open") !== null || undefined,
    () => undefined,
  );

/** 告诉台子现在是哪一屏，它跟着换大小和网址 */
export function useTellScreen(name: ScreenName) {
  useEffect(() => tellFrame(ownFrame(), "showcase-screen", name), [name]);
}

/** 接上窗口外面的菜单栏：states 是各条命令现在的样子，点了哪一条就 run 哪一条 */
export function useOuterMenu(states: CommandStates, run: (id: CommandId) => void) {
  const latest = useRef(run);
  useLayoutEffect(() => {
    latest.current = run;
  });
  useEffect(() => tellFrame(ownFrame(), "showcase-commands", states), [states]);
  // 换到没有外框的一屏时全部置灰，不留着上一屏的
  useEffect(() => () => tellFrame(ownFrame(), "showcase-commands", {}), []);
  useEffect(() => listenFrame(ownFrame(), "showcase-run", (id) => latest.current(id)), []);
}
