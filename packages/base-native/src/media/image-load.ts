import { useEffect, useState } from "react";
import type { ImageProps, ImageSourcePropType } from "react-native";

export type ImageState = "loading" | "loaded" | "error";

export type ImageLoadOptions = {
  /** 传 null 表示还没拿到地址，一直算加载中 */
  source: ImageSourcePropType | null;
  /** 状态变了时通知，刚出现时也通知一次 */
  onStateChange?: (state: ImageState) => void;
};

export type ImageLoad = {
  state: ImageState;
  /** 重新加载，给“点按重试”用 */
  retry: () => void;
  /** 写在 Image 的 key 上：换了图或重试时重新挂载，才会重新加载 */
  key: string;
  /** 展开到 Image 上。图里是什么由外面念，读屏不停在图上 */
  image: Pick<
    ImageProps,
    "accessible" | "fadeDuration" | "importantForAccessibility" | "onError" | "onLoad"
  >;
};

/** 一张图加载到哪一步，失败以后怎么重试。占位和失败时画什么由组件库定。规格见 docs/mobile/behavior.md */
export function useImageLoad({ source, onStateChange }: ImageLoadOptions): ImageLoad {
  /** 每重试一次加一 */
  const [attempt, setAttempt] = useState(0);
  const key = `${attempt} ${JSON.stringify(source)}`;
  // 记住结果是哪一次的，对不上就还在加载。不用 onLoadStart：iOS 上图片能马上拿到时，它比 onLoad 还晚到
  const [result, setResult] = useState<{ key: string; state: Exclude<ImageState, "loading"> }>();
  const state = result?.key === key ? result.state : "loading";
  // 只在状态变了时通知
  useEffect(() => onStateChange?.(state), [state]);

  return {
    state,
    retry: () => setAttempt(attempt + 1),
    key,
    image: {
      fadeDuration: 0,
      onLoad: () => setResult({ key, state: "loaded" }),
      onError: () => setResult({ key, state: "error" }),
      accessible: false,
      importantForAccessibility: "no",
    },
  };
}
