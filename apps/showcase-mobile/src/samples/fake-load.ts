import { useState } from "react";
import type { LoadMoreStatus } from "@ui/mobile-soft/load-more";

/** 假装去服务器拿数据，time 是要等多久，单位毫秒 */
export const wait = (time: number) => new Promise<void>((resolve) => setTimeout(resolve, time));

/** 一打开就在进行中的那几屏，多停一会儿，看得清也截得到图 */
export const LONG_WAIT = 4000;

/** 上拉加载用的示例数据：接上第二页，就没有更多了 */
export function useSamplePages<Item>(first: readonly Item[], second: readonly Item[]) {
  const [items, setItems] = useState(first);
  const [loadMore, setLoadMore] = useState<LoadMoreStatus>("idle");
  const onLoadMore = async () => {
    setLoadMore("loading");
    await wait(LONG_WAIT);
    setItems([...first, ...second]);
    setLoadMore("end");
  };
  return { items, loadMore, onLoadMore };
}
