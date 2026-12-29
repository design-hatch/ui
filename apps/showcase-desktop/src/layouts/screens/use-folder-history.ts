import type { BackForwardProps } from "@/components/ui/title-bar";
import { useKept } from "../use-kept";
import { useBackForward } from "./use-back-forward";

type Place = string | undefined;
type History = { past: readonly Place[]; now: Place; next: readonly Place[] };

/**
 * 在一屏里走过的文件夹，接在窗口的前进和后退前面：先退回上一个文件夹，退完了才离开这一屏。
 * 真的应用里每个文件夹有自己的地址，路由就管了，不用这一份
 */
export function useFolderHistory(first: Place) {
  const outer = useBackForward();
  const [{ past, now, next }, setHistory] = useKept<History>("folder", {
    past: [],
    now: first,
    next: [],
  });
  const nav: BackForwardProps = {
    onBack: past.length
      ? () =>
          setHistory(({ past, now, next }) => ({
            past: past.slice(0, -1),
            now: past.at(-1),
            next: [now, ...next],
          }))
      : outer.onBack,
    onForward: next.length
      ? () =>
          setHistory(({ past, now, next }) => ({
            past: [...past, now],
            now: next[0],
            next: next.slice(1),
          }))
      : outer.onForward,
  };
  return {
    folder: now,
    nav,
    go: (folder: Place) =>
      setHistory(({ past, now }) => ({ past: [...past, now], now: folder, next: [] })),
  };
}
