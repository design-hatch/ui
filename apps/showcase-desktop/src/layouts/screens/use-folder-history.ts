import type { BackForwardProps } from "@/components/ui/title-bar";
import { useKept } from "../use-kept";
import { useBackForward } from "./use-back-forward";

type Place = string | undefined;
type History = { past: readonly Place[]; now: Place; next: readonly Place[] };

/**
 * 在一屏里走过的文件夹，接在窗口的前进和后退前面：先退回上一个文件夹，退完了才离开这一屏。
 * 真的应用里每个文件夹有自己的地址，路由就管了，不用这一份
 */
export function useFolderHistory(first: Place, exists: (folder: string) => boolean) {
  const outer = useBackForward();
  const [{ past, now, next }, setHistory] = useKept<History>("folder", {
    past: [],
    now: first,
    next: [],
  });
  /** 去得了的：已经删掉的跳过，和现在同一个的也跳过，不然按了像没反应 */
  const isOther = (place: Place) => place !== now && (place === undefined || exists(place));
  const back = past.findLastIndex(isOther);
  const forward = next.findIndex(isOther);
  const nav: BackForwardProps = {
    onBack:
      back === -1
        ? outer.onBack
        : () => setHistory({ past: past.slice(0, back), now: past[back], next: [now, ...next] }),
    onForward:
      forward === -1
        ? outer.onForward
        : () =>
            setHistory({
              past: [...past, now],
              now: next[forward],
              next: next.slice(forward + 1),
            }),
  };
  return {
    folder: now,
    nav,
    go: (folder: Place) =>
      setHistory(({ past, now }) => ({ past: [...past, now], now: folder, next: [] })),
  };
}
