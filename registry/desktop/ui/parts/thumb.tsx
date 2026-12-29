"use client";

import { useState } from "react";
import { cx, type IconComponent } from "@/components/ui/lib";

export type ThumbProps = {
  /** 图片的地址。没有时传 null，只有渐变的占位；空的字符串也算没有 */
  src: string | null;
  /** 没加载出来时换成它 */
  icon: IconComponent;
  iconSize?: number;
  className?: string;
};

/** 缩略图：先是渐变的占位，滚到附近才加载，加载不出来换成图标。旁边写着名称，读屏跳过它 */
export function Thumb({ src: given, icon: Icon, iconSize = 24, className }: ThumbProps) {
  const src = given || null;
  /** 没加载出来的是哪一张：换了图片要重新试 */
  const [broken, setBroken] = useState<string | null>(null);
  return (
    <span
      aria-hidden
      className={cx(
        "relative flex items-center justify-center overflow-hidden rounded-ui-md bg-linear-to-bl from-ui-border-default to-ui-brand-muted",
        className,
      )}
    >
      {/* 一直都在：拖动时跟着光标的图标从这里取 */}
      <Icon
        data-icon=""
        size={iconSize}
        className={cx("text-ui-text-secondary", (src === null || broken !== src) && "hidden")}
      />
      {src !== null && broken !== src && (
        <img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          // 不然拖的是这张图，不是这个文件
          draggable={false}
          onError={() => setBroken(src)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
