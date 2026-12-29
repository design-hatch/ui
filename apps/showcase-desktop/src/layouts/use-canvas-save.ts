import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { attempt, type Request } from "./attempt";
import { useKept } from "./use-kept";

export type SaveState = "saved" | "saving" | "failed";

/** 停下来多久以后存，单位毫秒 */
const PAUSE = 800;

type Saving<Value> = {
  /** 已经存好的那一份 */
  stored: Value;
  sending: boolean;
  /** 没存成的那一份。再改、联网、按 ⌘S 时重试 */
  failed?: { value: Value };
};

/**
 * 自动保存：改完停一会儿就存，没存成的联网以后再试。离开时还没存的马上存，
 * 存到哪一份跟着这一屏记住，回来时接着
 */
export function useCanvasSave<Value>(value: Value, onSave: Request<[Value]>) {
  const [now, setNow] = useKept<Saving<Value>>("saving", { stored: value, sending: false });
  const latest = useRef({ value, onSave, now });
  useLayoutEffect(() => {
    latest.current = { value, onSave, now };
  });
  const here = useRef(false);

  const run = useCallback(async () => {
    const { value: mine, onSave: save, now: before } = latest.current;
    // 一次只存一份，存着的时候又改了，存完再存
    if (before.sending || mine === before.stored) return;
    const put = (next: Saving<Value>) => {
      latest.current.now = next;
      setNow(next);
    };
    put({ stored: before.stored, sending: true });
    const reason = await attempt(() => save(mine));
    put(
      reason
        ? { stored: before.stored, sending: false, failed: { value: mine } }
        : { stored: mine, sending: false },
    );
    if (!reason && !here.current && latest.current.value !== mine) void run();
  }, [setNow]);

  const { stored, sending, failed } = now;
  const saved = !sending && value === stored;
  const waiting = !sending && !saved && failed?.value === value;
  useEffect(() => {
    if (sending || saved || waiting) return;
    const wait = setTimeout(() => void run(), PAUSE);
    return () => clearTimeout(wait);
  }, [value, sending, saved, waiting, run]);
  useEffect(() => {
    here.current = true;
    const again = () => void run();
    // 上次离开时没存成的，回来先试一次
    again();
    addEventListener("online", again);
    return () => {
      here.current = false;
      removeEventListener("online", again);
      again();
    };
  }, [run]);
  const state: SaveState = saved ? "saved" : waiting ? "failed" : "saving";
  return { state, save: () => void run() };
}
