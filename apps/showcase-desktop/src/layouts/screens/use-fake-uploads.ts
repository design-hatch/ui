import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Transfer } from "../../components/transfer-panel";
import { MB } from "../file-size";
import { useKept } from "../use-kept";

/** 照设计稿：剩下的 2.1 MB 要 4 秒 */
const SPEED = 0.525 * MB;
/** 再大的文件也不会超过这么多秒 */
const LONGEST = 12;
/** 隔这么久走一步，单位毫秒 */
const TICK = 250;
/** 一打开就在传的，先停在设计稿的样子上让人看清 */
const FIRST = 2500;

const speedOf = (total = 0) => Math.max(SPEED, total / LONGEST);

/** 走一步，同时传两个。没有变的几项还是原来的对象 */
function step(transfers: readonly Transfer[], online: boolean): readonly Transfer[] {
  let room = 2 - transfers.filter(({ state }) => state === "running").length;
  return transfers.map((transfer) => {
    const { state, loaded = 0, total = 0 } = transfer;
    if (state === "waiting" && room > 0) {
      room -= 1;
      return { ...transfer, state: "running" };
    }
    if (state !== "running") return transfer;
    if (!online) return { ...transfer, state: "error", error: "网络断开了" };
    const speed = speedOf(total);
    const next = Math.min(total, loaded + (speed * TICK) / 1000);
    return next >= total
      ? { ...transfer, loaded: total, state: "done" }
      : { ...transfer, loaded: next, remaining: (total - next) / speed };
  });
}

/** 假装的上传：真的应用里换成自己的接口。离开这一屏时停下，回来接着传 */
export function useFakeUploads(initial: readonly Transfer[]) {
  const [transfers, setTransfers] = useKept("transfers", initial);
  const [open, setOpen] = useKept("transfers-open", initial.length > 0);
  const [resting, setResting] = useState(initial.length > 0);
  const latest = useRef(transfers);
  useLayoutEffect(() => {
    latest.current = transfers;
  });
  const busy = transfers.some(({ state }) => state === "running" || state === "waiting");
  useEffect(() => {
    if (!resting) return;
    const timer = setTimeout(() => setResting(false), FIRST);
    return () => clearTimeout(timer);
  }, [resting]);
  useEffect(() => {
    if (!busy || resting) return;
    const timer = setInterval(() => setTransfers(step(latest.current, navigator.onLine)), TICK);
    return () => clearInterval(timer);
  }, [busy, resting, setTransfers]);

  const change = (keys: readonly string[], next: Partial<Transfer>) =>
    setTransfers((all) => all.map((one) => (keys.includes(one.key) ? { ...one, ...next } : one)));
  return {
    transfers,
    open,
    onOpenChange: setOpen,
    onPause: (keys: readonly string[]) => change(keys, { state: "paused" }),
    onResume: (keys: readonly string[]) => change(keys, { state: "waiting" }),
    // 断在哪里就从哪里接着传
    onRetry: (keys: readonly string[]) => change(keys, { state: "waiting", error: undefined }),
    onCancel: (keys: readonly string[]) =>
      setTransfers((all) => all.filter(({ key }) => !keys.includes(key))),
    /** 上一批都传完了就换掉，还在传的接在前面 */
    start(added: readonly { key: string; name: string; total: number }[]) {
      setResting(false);
      setTransfers((all) => [
        ...added.map((one): Transfer => ({ ...one, state: "waiting", loaded: 0 })),
        ...(all.every(({ state }) => state === "done") ? [] : all),
      ]);
      setOpen(true);
    },
  };
}
