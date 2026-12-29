import { useSyncExternalStore } from "react";

export type Option<T extends string> = { value: T; label: string };

type Settings<T extends string> = {
  /** 网址里的名字，例如 ?scheme=dark。网址里写了就以网址为准，直到自己点了开关 */
  param: string;
  /** 记到本机用的名字。不写就不记，刷新以后恢复 */
  saveAs?: string;
  options: readonly Option<T>[];
  fallback: T;
  /** 除了重新渲染还要做什么，例如改 html 上的类名 */
  apply?: (value: T) => void;
};

/** 浏览器不让存的时候，碰一下 localStorage 就报错：当作没有记 */
const saved = {
  read(name: string) {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  write(name: string, value: string) {
    try {
      localStorage.setItem(name, value);
    } catch {
      // 这次照样生效，只是下次不记得
    }
  },
};

/** 展示应用自己的一个开关：深浅色、平台、窗口有没有焦点、台子缩不缩放 */
export function choiceStore<T extends string>(settings: Settings<T>) {
  const { param, saveAs, options, fallback, apply } = settings;
  const listeners = new Set<() => void>();
  const known = (text: string | null) => options.find(({ value }) => value === text)?.value;
  /** 网址里写的，或者外面的台子指定的 */
  let forced: T | undefined;
  /** 这次打开以后点过的 */
  let picked: T | undefined;

  /** own 是这一屏画板上的样子：点过、网址里写了的不看它，本机以前记的排在它后面 */
  const read = (own?: T): T =>
    forced ?? picked ?? own ?? known(saveAs ? saved.read(saveAs) : null) ?? fallback;

  const changed = () => {
    apply?.(read());
    for (const listener of listeners) listener();
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    /** 渲染前调用一次，免得先闪一下别的样子 */
    start() {
      forced = known(new URLSearchParams(location.search).get(param));
      changed();
      // 在别的标签页、台子的框里改了，这里跟着变
      addEventListener("storage", (event) => {
        if (event.key !== null && event.key !== saveAs) return;
        picked = undefined;
        changed();
      });
    },
    /** 点了开关：网址里写的不再算数，也从网址里去掉，不然一刷新又变回去 */
    set(value: T) {
      forced = undefined;
      picked = value;
      const url = new URL(location.href);
      if (url.searchParams.has(param)) {
        url.searchParams.delete(param);
        history.replaceState(history.state, "", url);
      }
      if (saveAs) saved.write(saveAs, value);
      changed();
    },
    /** 外面的台子指定，和写在网址里一样。认不出的不管 */
    force(text: string | null) {
      const value = known(text);
      if (!value) return;
      forced = value;
      changed();
    },
    /** 别的原因让结果变了，例如系统换了深浅色 */
    changed,
    use: (own?: T) =>
      useSyncExternalStore(
        subscribe,
        () => read(own),
        () => own ?? fallback,
      ),
  };
}
