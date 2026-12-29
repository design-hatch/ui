import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { attempt, type Request } from "./attempt";
import { useKept } from "./use-kept";

export type SaveState = "saved" | "saving" | "failed";

/** 停下来多久以后存，单位毫秒 */
const PAUSE = 800;

type Saving<Value> = {
  /** 已经存好的那一份 */
  stored: Value;
  /** 正在存的那一次，没成功返回原因 */
  sending?: Promise<string | undefined>;
  /** 没存成的那一份。再改、联网、按 ⌘S 时重试 */
  failed?: { value: Value };
};

/**
 * 自动保存：改完停一会儿就存，没存成的联网以后再试。离开时还没存的马上存，
 * 存到哪一份跟着这一屏记住，回来时接着
 */
export function useCanvasSave<Value>(value: Value, onSave: Request<[Value]>) {
  const [now, setNow] = useKept<Saving<Value>>("saving", { stored: value });
  const latest = useRef({ value, onSave, now });
  useLayoutEffect(() => {
    latest.current = { value, onSave, now };
  });
  const here = useRef(false);

  const run = useCallback((): Promise<string | undefined> | undefined => {
    const { value: mine, onSave: save } = latest.current;
    const { stored, sending } = latest.current.now;
    // 一次只存一份，存着的时候又改了，存完再存
    if (sending || mine === stored) return sending;
    const put = (next: Saving<Value>) => {
      latest.current.now = next;
      setNow(next);
    };
    const sent = attempt(() => save(mine)).then((reason) => {
      put(reason ? { stored, failed: { value: mine } } : { stored: mine });
      if (!reason && !here.current && latest.current.value !== mine) void run();
      return reason;
    });
    put({ stored, sending: sent });
    return sent;
  }, [setNow]);
  /** 要关了：存到没有改动为止。没存成返回原因 */
  const settle = async (): Promise<string | undefined> => {
    while (latest.current.value !== latest.current.now.stored) {
      const reason = await run();
      if (reason) return reason;
    }
    return undefined;
  };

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
  return { state, save: () => void run(), settle };
}
