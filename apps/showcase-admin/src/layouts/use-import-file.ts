import { useEffect, useRef, useState } from "react";
import type { UploadFile } from "@/components/ui/file-upload";
import { NOT_SENT } from "./use-submit";
import { type ImportRow, rowsError } from "./import-check.ts";

/** 读好的文件 */
export type ImportFile = { name: string; size: number; rows: readonly ImportRow[] };

/**
 * 上传一个文件，读出里面的行。没成功时返回原因，不用再传一次就知道不行的（例如表头不对）写 final。
 * 取消、换了文件、离开这一页时 signal 会触发
 */
export type ReadFile = (
  file: File,
  options: { signal: AbortSignal; onProgress: (percent: number) => void },
) => Promise<{ rows: readonly ImportRow[] } | { error: string; final?: boolean }>;

type State = UploadFile & {
  rows?: readonly ImportRow[];
  /** 重试时要再传的那个文件。没有就不能重试 */
  source?: File;
};

/** 一次只收一个文件：再选一个就换掉，前一个还在传的就停下 */
export function useImportFile(first: ImportFile | undefined, onRead: ReadFile) {
  const [file, setFile] = useState<State | undefined>(() => first && readyOf(first));
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  const start = async (source: File) => {
    running.current?.abort();
    const mine = new AbortController();
    running.current = mine;
    const base = { key: "file", name: source.name, size: source.size };
    /** 已经取消、换掉的，回来的结果不要 */
    const show = (next: State) => !mine.signal.aborted && setFile(next);
    show({ ...base, state: "uploading", progress: 0 });
    let read: Awaited<ReturnType<ReadFile>>;
    try {
      read = await onRead(source, {
        signal: mine.signal,
        onProgress: (progress) => show({ ...base, state: "uploading", progress }),
      });
    } catch {
      read = { error: NOT_SENT };
    }
    if ("error" in read)
      return show({
        ...base,
        state: "error",
        error: read.error,
        source: read.final ? undefined : source,
      });
    const error = rowsError(read.rows.length);
    show(error ? { ...base, state: "error", error } : readyOf({ ...base, rows: read.rows }));
  };

  return {
    file,
    /** 读好了才有 */
    rows: file?.rows,
    start,
    clear: () => {
      running.current?.abort();
      setFile(undefined);
    },
  };
}

const readyOf = ({ name, size, rows }: ImportFile): State => ({
  key: "file",
  name,
  size,
  state: "done",
  detail: `${rows.length.toLocaleString("en-US")} 行`,
  rows,
});
