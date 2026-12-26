import { useRef } from "react";
import { attempt, type Request } from "./attempt";

/**
 * 先改画面再存，按 id 各记各的。还没存完又改了，等这一次回来再存最后改成的样子，先后不会乱；
 * 没存上时交给 onFail，把画面改回上一次存好的样子
 */
export function useLatestSave<Value>(
  onSave: Request<[id: string, value: Value]>,
  onFail: (id: string, saved: Value, reason: string, wanted: Value) => void,
) {
  const lines = useRef(new Map<string, { saved: Value; wanted: Value }>());
  /** saved 是改之前的，已经在存这一条时不看它 */
  return async (id: string, saved: Value, wanted: Value) => {
    const running = lines.current.get(id);
    if (running) {
      running.wanted = wanted;
      return;
    }
    const line = { saved, wanted };
    lines.current.set(id, line);
    for (;;) {
      const sent = line.wanted;
      const reason = await attempt(() => onSave(id, sent));
      if (!reason) line.saved = sent;
      if (line.wanted !== sent) continue;
      lines.current.delete(id);
      if (reason) onFail(id, line.saved, reason, sent);
      return;
    }
  };
}
