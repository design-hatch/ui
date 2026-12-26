import { useEffect, useRef, useState } from "react";
import type { DateRange } from "@/components/ui/date";

/** 看板里的一块，自己取数，出错也只影响自己 */
export type Part<Data> = {
  /** 打开时就有的，不传就先取一次。null 是还没有数据，"failed" 是没有加载出来 */
  initial?: Data | null | "failed";
  /** 没取到就抛出错误 */
  load: (range: DateRange) => Promise<Data | null>;
};

export type PartState<Data> = {
  /** undefined 是还没取到，null 是还没有数据。换时间范围时，新的到之前一直是旧的 */
  data: Data | null | undefined;
  failed: boolean;
  loading: boolean;
  /** 同样的时间范围再取一次。没取到时返回 false，手上有的留着不动 */
  reload: () => Promise<boolean>;
};

/** 时间范围一变就重新取，晚到的旧结果不要。part 不传时什么都不做 */
export function usePart<Data>(part: Part<Data> | undefined, range: DateRange): PartState<Data> {
  const key = `${range.from} ${range.to}`;
  const [state, setState] = useState<{ key: string; data?: Data | null; failed: boolean }>(() => {
    const initial = part?.initial;
    if (initial === undefined) return { key: "", failed: false };
    return initial === "failed" ? { key, failed: true } : { key, data: initial, failed: false };
  });
  const [again, setAgain] = useState(false);
  /** 第几次取，只认最后一次的结果 */
  const turn = useRef(0);

  const load = async () => {
    if (!part) return true;
    turn.current += 1;
    const mine = turn.current;
    const next = await part.load(range).then(
      (data) => ({ key, data, failed: false }),
      () => ({ key, failed: true }),
    );
    if (mine !== turn.current) return true;
    setState((now) => (next.failed && now.key === key && now.data !== undefined ? now : next));
    setAgain(false);
    return !next.failed;
  };
  useEffect(() => {
    if (state.key !== key) void load();
    return () => {
      turn.current += 1;
      setAgain(false);
    };
    // 只看时间范围有没有变。来回切换时，换回手上这一份就不用再取
  }, [key]);

  return {
    data: state.data,
    failed: state.failed,
    loading: part !== undefined && (again || state.key !== key),
    reload: () => {
      setAgain(true);
      return load();
    },
  };
}
