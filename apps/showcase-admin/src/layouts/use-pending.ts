import { useRef, useState } from "react";
import { attempt } from "./attempt";

/** 几条里哪几条正在等接口，按 id 记。同一条还没回来时又来一次，不会再发 */
export function usePending() {
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set());
  // 同一瞬间按两下，第二下还看不到新的 ids
  const running = useRef(new Set<string>());
  const sync = () => setIds(new Set(running.current));
  return {
    has: (id: string | undefined) => id !== undefined && ids.has(id),
    /** 做成了返回 undefined，没做成返回原因，没有再发的返回空字符串 */
    run: async (id: string, request: () => Promise<string | void>) => {
      if (running.current.has(id)) return "";
      running.current.add(id);
      sync();
      const reason = await attempt(request);
      running.current.delete(id);
      sync();
      return reason;
    },
  };
}
