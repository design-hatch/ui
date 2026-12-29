import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { attempt, type Request } from "./attempt";

export type SaveState = "saved" | "saving" | "failed";

/** 停下来多久以后存，单位毫秒 */
const PAUSE = 800;

/** 自动保存：改完停一会儿就存，没存成的联网以后再试。离开时还没存的马上存 */
export function useCanvasSave<Value>(value: Value, onSave: Request<[Value]>) {
  const [state, setState] = useState<SaveState>("saved");
  const latest = useRef({ value, onSave });
  useLayoutEffect(() => {
    latest.current = { value, onSave };
  });
  /** 已经存好的，或者正在存的那一份 */
  const sent = useRef(value);
  const here = useRef(false);

  const run = useCallback(async () => {
    const { value: mine, onSave: save } = latest.current;
    if (sent.current === mine) return;
    const before = sent.current;
    sent.current = mine;
    if (here.current) setState("saving");
    const reason = await attempt(() => save(mine));
    // 等的时候又存了一次，以后一次的结果为准
    if (sent.current !== mine) return;
    if (reason) sent.current = before;
    if (here.current)
      setState(reason ? "failed" : latest.current.value === mine ? "saved" : "saving");
  }, []);

  useEffect(() => {
    if (sent.current === value) return;
    setState("saving");
    const wait = setTimeout(() => void run(), PAUSE);
    return () => clearTimeout(wait);
  }, [value, run]);
  useEffect(() => {
    here.current = true;
    const again = () => void run();
    addEventListener("online", again);
    return () => {
      here.current = false;
      removeEventListener("online", again);
      void run();
    };
  }, [run]);
  return { state, save: () => void run() };
}
