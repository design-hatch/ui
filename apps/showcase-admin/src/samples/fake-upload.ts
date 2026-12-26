import { useEffect, useRef, useState } from "react";

type Upload = {
  key: string;
  name: string;
  state: "waiting" | "uploading" | "done" | "error";
  progress?: number;
  error?: string;
};

/** 一次最多同时传几个，其余的等着 */
const TOGETHER = 2;

/**
 * 假装上传：文件不会离开这台电脑，只是让进度往前走。每选到第三个，第一次会失败，重试就好。
 * 真的项目里在这里发请求，用请求的进度改这份列表
 */
export function useFakeUpload<Item extends Upload>(
  initial: readonly Item[],
  /** 除了名字和状态，这一项还要什么 */
  make: (file: File) => Omit<Item, keyof Upload>,
) {
  const [items, setItems] = useState(initial);
  const count = useRef(0);
  const failing = useRef(new Set<string>());
  const busy = items.some(({ state }) => state === "waiting" || state === "uploading");
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => setItems((now) => step(now, failing.current)), 300);
    return () => clearInterval(timer);
  }, [busy]);
  const patch = (key: string, change: Partial<Upload>) =>
    setItems((now) => now.map((item) => (item.key === key ? { ...item, ...change } : item)));
  return {
    items,
    add: (files: readonly File[]) => {
      const added = files.map((file) => {
        count.current += 1;
        const key = `new-${count.current}`;
        if (count.current % 3 === 0) failing.current.add(key);
        return { ...make(file), key, name: file.name, state: "waiting" } as Item;
      });
      setItems((now) => [...now, ...added]);
    },
    remove: (key: string) => setItems((now) => now.filter((item) => item.key !== key)),
    retry: (key: string) => {
      failing.current.delete(key);
      patch(key, { state: "waiting", progress: undefined, error: undefined });
    },
  };
}

function step<Item extends Upload>(items: readonly Item[], failing: ReadonlySet<string>): Item[] {
  let free = TOGETHER - items.filter(({ state }) => state === "uploading").length;
  return items.map((item) => {
    if (item.state === "waiting" && free > 0) {
      free -= 1;
      return { ...item, state: "uploading", progress: 0 };
    }
    if (item.state !== "uploading") return item;
    const progress = (item.progress ?? 0) + 14;
    if (progress > 60 && failing.has(item.key))
      return { ...item, state: "error", error: "网络中断了，请重试" };
    return progress >= 100 ? { ...item, state: "done" } : { ...item, progress };
  });
}
