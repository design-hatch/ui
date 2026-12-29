import { useEffect, useRef, useState } from "react";
import { attempt } from "./attempt";
import { useKept } from "./use-kept";

/**
 * 真的去下载：从 from 接着下，下了多少随时报。做完返回 undefined，没做成返回原因。
 * signal 被取消时停下来，返回什么都不算
 */
export type Download = (options: {
  from: number;
  onProgress: (loaded: number) => void;
  signal: AbortSignal;
}) => Promise<string | undefined>;

/**
 * 一打开就接着下，离开这一页就停。loaded 是打开时已经下了多少，单位都是字节。
 * speed 是每秒多少字节，刚开始还不知道；failure 是没下完的原因，用 retry 从断开的地方接着下
 */
export function useDownload(download: Download, { loaded: first = 0 }: { loaded?: number } = {}) {
  const [loaded, setLoaded] = useKept("loaded", first);
  const [speed, setSpeed] = useState<number>();
  const [status, setStatus] = useState<"running" | "failed" | "done">("running");
  const [failure, setFailure] = useState<string>();
  const latest = useRef({ download, loaded });
  useEffect(() => {
    latest.current = { download, loaded };
  });

  useEffect(() => {
    if (status !== "running") return;
    const stop = new AbortController();
    const { signal } = stop;
    const { download: run, loaded: from } = latest.current;
    const started = performance.now();
    const onProgress = (next: number) => {
      if (signal.aborted) return;
      setLoaded(next);
      const seconds = (performance.now() - started) / 1000;
      if (next > from && seconds > 0) setSpeed((next - from) / seconds);
    };
    void attempt(() => run({ from, onProgress, signal })).then((reason) => {
      if (signal.aborted) return;
      setSpeed(undefined);
      setFailure(reason);
      setStatus(reason ? "failed" : "done");
    });
    return () => stop.abort();
  }, [status, setLoaded]);

  return { loaded, speed, status, failure, retry: () => setStatus("running") };
}
