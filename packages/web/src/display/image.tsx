"use client";

import { ImageOff, Image as Picture } from "lucide-react";
import { type ReactNode, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { cx, mergeClasses } from "../common/lib.ts";

export type ImageProps = {
  /** 写好的图片，例如 <img src="…" alt="窗边的会议桌" />，会裁切铺满。还没有地址时传 null，显示占位 */
  children: ReactNode;
  /**
   * 宽和高的比例，先按它占好位置，加载完页面不会跳。
   * 写 fill 时高度由 className 定，例如 h-50 ui-tablet:h-130
   */
  ratio?: keyof typeof RATIOS;
  /** 图注：写图里看不出来的信息，例如拍摄时间或来源，不重复正文 */
  caption?: ReactNode;
  /** 没加载出来时写在占位里的字 */
  failedText?: ReactNode;
  /** 排布和定宽度 */
  className?: string;
  classNames?: {
    /** 裁切图片的那一块：圆角、占位的底色 */
    box?: string;
    caption?: string;
  };
};

const RATIOS = {
  "16:9": "aspect-video",
  "4:3": "aspect-4/3",
  "1:1": "aspect-square",
  fill: "min-h-0 flex-1",
} as const;

/** 图片 Image：按比例留好位置，加载中有占位，加载失败时写明 */
export function Image({
  children,
  ratio = "16:9",
  caption,
  failedText = "图片没有加载出来",
  className,
  classNames,
}: ImageProps) {
  const holder = useRef<HTMLDivElement>(null);
  const state = useImageState(holder);
  return (
    // 图注会增减，外层固定用一种标签，不然里面的图片会整个重来。没有图注时不让读屏念成插图
    <figure
      role={caption ? undefined : "presentation"}
      className={mergeClasses("flex w-full min-w-0 flex-col gap-2", className)}
    >
      <div
        className={mergeClasses(
          "relative isolate overflow-hidden rounded-ui-2xl bg-ui-bg-sunken",
          state !== "loaded" && "forced-colors:border",
          RATIOS[ratio],
          classNames?.box,
        )}
      >
        {state !== "loaded" && (
          <div className="absolute inset-0 -z-1 flex flex-col items-center justify-center gap-2 p-4 text-center">
            {state === "failed" ? (
              <>
                <ImageOff aria-hidden size={32} className="shrink-0 text-ui-text-tertiary" />
                <span className="text-ui-md text-ui-text-secondary">{failedText}</span>
              </>
            ) : (
              <Picture aria-hidden size={32} className="shrink-0 text-ui-text-disabled" />
            )}
          </div>
        )}
        <div
          ref={holder}
          className={cx(
            // 没加载出来时浏览器会把替代文字写在图上，只留给读屏
            "size-full *:size-full [&_img]:size-full [&_img]:object-cover [&_img]:text-transparent",
            (state === "failed" || state === "changing") && "opacity-0",
          )}
        >
          {children}
        </div>
      </div>
      {caption && (
        <figcaption
          className={mergeClasses(
            "text-ui-sm wrap-anywhere text-ui-text-tertiary",
            classNames?.caption,
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * loading 是第一张还没好，这时不盖住图片：脚本接上以前、没有脚本时，加载好的图片照样看得到。
 * changing 是换了地址，新的一张还没好，旧的先藏起来
 */
type ImageState = "loading" | "changing" | "loaded" | "failed";

/** 看里面的 <img> 加载得怎么样。只看页面上的元素，所以换成别的图片组件也认得 */
function useImageState(holder: RefObject<HTMLElement | null>): ImageState {
  const [state, setState] = useState<ImageState>("loading");
  useLayoutEffect(() => {
    const own = holder.current;
    if (!own) return;
    /** 每看一次加一，早先没量完的结果就不算了 */
    let turn = 0;
    const settle = (next: ImageState) => {
      turn += 1;
      setState(next);
    };
    const look = (busy: "loading" | "changing") => {
      const image = own.querySelector("img");
      // 放的不是图片就直接显示，什么都没放算还没好
      if (!image) return settle(own.childElementCount > 0 ? "loaded" : "loading");
      if (!image.complete) return settle(busy);
      if (image.naturalWidth > 0) return settle("loaded");
      // 已经结束了，却量不出宽：多半是失败了，也可能是没写尺寸的 SVG，要解码一次才知道
      settle(busy);
      const now = turn;
      image.decode().then(
        () => now === turn && settle("loaded"),
        () => now === turn && settle("failed"),
      );
    };
    // 脚本接上以前可能已经加载完或失败了，那时的事件收不到，先看一眼
    look("loading");
    // 这两个事件不冒泡，在往下传的时候接住
    const onLoad = () => settle("loaded");
    const onError = (event: Event) => event.target instanceof HTMLImageElement && settle("failed");
    own.addEventListener("load", onLoad, true);
    own.addEventListener("error", onError, true);
    const observer = new MutationObserver(() => look("changing"));
    observer.observe(own, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "srcset"],
    });
    return () => {
      turn += 1;
      observer.disconnect();
      own.removeEventListener("load", onLoad, true);
      own.removeEventListener("error", onError, true);
    };
  }, [holder]);
  return state;
}
