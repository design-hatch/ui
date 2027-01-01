/*
 * 裁剪时，框和图片的位置怎么换算。
 *
 * 只有计算，test/ 里直接测。手势回调里也要调用，所以回调用到的函数都要写 "worklet"。
 * 除了框的大小，都按原图的单位算，不是屏幕上的点。
 */

import { clamp } from "../../internal/range";

export type Size = {
  /** 宽 */
  width: number;
  /** 高 */
  height: number;
};

/** 裁剪范围：在原图上的位置和大小，单位和原图的宽高相同，都是整数 */
export type CropArea = Size & {
  /** 左边离原图的左边多远 */
  x: number;
  /** 上边离原图的上边多远 */
  y: number;
};

/** 没放大时框住原图多宽：图片刚好铺满框，aspect 是框的宽除以高 */
export function coveredWidth(image: Size, aspect: number): number {
  "worklet";
  return Math.min(image.width, image.height * aspect);
}

/** 放大 zoom 倍时，框的中心能到的范围：离图片的边至少半个框，图片才始终铺满框 */
export function cropReach(image: Size, aspect: number, zoom: number) {
  "worklet";
  const covered = coveredWidth(image, aspect);
  const halfX = covered / zoom / 2;
  const halfY = covered / aspect / zoom / 2;
  return {
    left: halfX,
    right: image.width - halfX,
    top: halfY,
    bottom: image.height - halfY,
  };
}

/** 归位：倍数在 1 到 maxZoom 之间，中心挪到最近的、图片铺满框的地方 */
export function settleCrop(
  image: Size,
  aspect: number,
  maxZoom: number,
  wanted: {
    /** 想放大到几倍，1 是刚好铺满框 */
    zoom: number;
    /** 框的中心想对着原图的哪里，横向 */
    x: number;
    /** 框的中心想对着原图的哪里，纵向 */
    y: number;
  },
) {
  "worklet";
  const zoom = clamp(wanted.zoom, 1, maxZoom);
  const { left, right, top, bottom } = cropReach(image, aspect, zoom);
  return { zoom, x: clamp(wanted.x, left, right), y: clamp(wanted.y, top, bottom) };
}

/** 交给使用方去裁的范围，取整以后也不超出原图。x、y 是框的中心 */
export function cropAreaOf(
  image: Size,
  aspect: number,
  {
    zoom,
    x,
    y,
  }: {
    /** 放大了几倍，1 是刚好铺满框 */
    zoom: number;
    /** 框的中心对着原图的哪里，横向 */
    x: number;
    /** 框的中心对着原图的哪里，纵向 */
    y: number;
  },
): CropArea {
  const covered = coveredWidth(image, aspect);
  const width = Math.min(image.width, Math.round(covered / zoom));
  const height = Math.min(image.height, Math.round(covered / aspect / zoom));
  return {
    x: clamp(Math.round(x - width / 2), 0, image.width - width),
    y: clamp(Math.round(y - height / 2), 0, image.height - height),
    width,
    height,
  };
}
