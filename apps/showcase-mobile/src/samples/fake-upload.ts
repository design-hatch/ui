import { useEffect, useState } from "react";
import type { UploadFile } from "@ui/mobile-soft/file-upload";
import type { UploadImage } from "@ui/mobile-soft/image-upload";
import type { Upload } from "../layouts/use-submit";
import { SheetIcon } from "../sample-icons";
import { LONG_WAIT } from "./fake-load";

// 假装上传：不打开相册和文件选择，点一次添加一个示例，进度自己走

type Item = Upload & { id: string; progress?: number };

/** 每隔这么久走一步 */
const STEP = 200;

const isBusy = ({ state }: Upload) => state === "waiting" || state === "uploading";

/**
 * 依次添加 samples 里的，加的第二个传到一半会失败一次，用来看重试。
 * 打开时就在传的，先停一会儿再走，看得清也截得到图
 */
function useSampleUploads<T extends Item>(
  first: readonly T[],
  samples: readonly Omit<T, "id" | "state">[],
  /** 同时传几个 */
  atOnce: number,
) {
  const [items, setItems] = useState(first);
  const [added, setAdded] = useState(0);
  const [failing, setFailing] = useState(true);
  const [held, setHeld] = useState(() => first.some(isBusy));
  const running = !held && items.some(isBusy);

  useEffect(() => {
    if (!held) return;
    const timer = setTimeout(() => setHeld(false), LONG_WAIT);
    return () => clearTimeout(timer);
  }, [held]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setItems((all) => {
        const moving = all.filter(isBusy).slice(0, atOnce);
        return all.map((item): T => {
          if (!moving.includes(item)) return item;
          const progress = (item.progress ?? 0) + 5;
          if (failing && item.id === "added-2" && progress > 50) return { ...item, state: "error" };
          return { ...item, progress, state: progress >= 100 ? "done" : "uploading" };
        });
      });
    }, STEP);
    return () => clearInterval(timer);
  }, [running, failing, atOnce]);

  return {
    items,
    add: () => {
      const sample = samples[added % samples.length];
      setAdded(added + 1);
      // 去掉了 id 和 state 的 T，补上就是 T，TypeScript 推不出来
      const item = { ...sample, id: `added-${added + 1}`, state: "waiting" } as unknown as T;
      setItems([...items, item]);
    },
    remove: (id: string) => setItems(items.filter((item) => item.id !== id)),
    retry: (id: string) => {
      setFailing(false);
      setItems(
        items.map((item): T =>
          item.id === id ? { ...item, state: "waiting", progress: 0 } : item,
        ),
      );
    },
  };
}

const PHOTOS = [
  { source: require("../../assets/photos/river-morning.jpg") },
  { source: require("../../assets/photos/hill-trail.jpg") },
  { source: require("../../assets/photos/old-town.jpg") },
  { source: require("../../assets/photos/city-night.jpg") },
  { source: require("../../assets/photos/coffee-pastry.jpg") },
  { source: require("../../assets/photos/winter-market.jpg") },
];

/** 图片一张一张传，参数是打开时已经选好的。返回的直接交给图片上传 */
export function useSampleImages(first: readonly UploadImage[] = []) {
  const { items, add, remove, retry } = useSampleUploads<UploadImage>(first, PHOTOS, 1);
  return { images: items, onAdd: add, onRemove: remove, onRetry: retry };
}

const FILES = [
  { name: "会议记录.pdf", size: 2_400_000 },
  { name: "预算表.xlsx", size: 2_400_000, icon: SheetIcon },
];

/** 文件同时传，参数是打开时已经选好的。返回的直接交给文件上传 */
export function useSampleFiles(first: readonly UploadFile[] = []) {
  const { items, add, remove, retry } = useSampleUploads<UploadFile>(first, FILES, 3);
  return {
    files: items,
    onAdd: add,
    onRemove: ({ id }: UploadFile) => remove(id),
    onRetry: ({ id }: UploadFile) => retry(id),
  };
}
