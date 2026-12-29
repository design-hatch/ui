/**
 * 真的去下载：从 from 接着下，下了多少随时报。做完返回 undefined，没做成返回原因，例如“网络断开了”。
 * signal 被取消时停下来，返回什么都不算
 */
export type Download = (options: {
  from: number;
  onProgress: (loaded: number) => void;
  signal: AbortSignal;
}) => Promise<string | void>;

export type DownloadState = {
  /** 下了多少，单位字节 */
  loaded: number;
  /** 每秒多少字节，刚开始还不知道 */
  speed?: number;
  status: "running" | "failed" | "done";
  /** 没下完的原因 */
  failure?: string;
};

/**
 * 一次下载，马上开始。放在窗口外面：窗口收起了照样在下，再打开接着看，只有 cancel 才停。
 * from 是以前已经下了多少；retry 从断开的地方接着下
 */
export function createDownload(download: Download, { from = 0 }: { from?: number } = {}) {
  let state: DownloadState = { loaded: from, status: "running" };
  const stop = new AbortController();
  const listeners = new Set<() => void>();
  const change = (next: DownloadState) => {
    state = next;
    for (const listener of [...listeners]) listener();
  };

  const run = async () => {
    const start = state.loaded;
    const began = performance.now();
    const onProgress = (loaded: number) => {
      if (stop.signal.aborted || state.status !== "running") return;
      const seconds = (performance.now() - began) / 1000;
      const speed = loaded > start && seconds > 0 ? (loaded - start) / seconds : undefined;
      change({ loaded, speed, status: "running" });
    };
    let failure: string | void;
    try {
      failure = await download({ from: start, onProgress, signal: stop.signal });
    } catch {
      failure = "网络断开了";
    }
    if (stop.signal.aborted) return;
    const { loaded } = state;
    change(failure ? { loaded, status: "failed", failure } : { loaded, status: "done" });
  };
  void run();

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    retry() {
      if (stop.signal.aborted || state.status !== "failed") return;
      change({ loaded: state.loaded, status: "running" });
      void run();
    },
    cancel: () => stop.abort(),
  };
}
export type DownloadTask = ReturnType<typeof createDownload>;
