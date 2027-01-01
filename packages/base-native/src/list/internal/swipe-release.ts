/*
 * 左滑操作跟手时停在哪、松手后去哪。
 *
 * 只有计算，test/ 里直接测。手势回调里也要调用，所以这里的函数都要写 "worklet"。
 * 各处的 offset 都是这一行往左走了多少，不大于 0。
 */

/**
 * 左滑的一行停在哪
 *
 * - `closed`：收着，只看得到条目
 * - `open`：全部操作按钮都露出来
 * - `confirm`：删除按钮换成“确认删除”，盖住别的按钮
 */
export type SwipeStage = "closed" | "open" | "confirm";

/** 从屏幕左右边缘这么近开始的横滑，留给系统返回 */
const EDGE = 30;
/** 甩得够快就不看滑了多远，单位是每秒 */
const FLING = 500;
/** 认出是横滑之前，手指一般已经走了这么多。这一段不算，不然这一行会突然跳一下 */
const SLOP = 20;
/** 没有删除时，滑过全部按钮以后越拉越紧 */
const RESISTANCE = 0.2;

/** 停在这个阶段时往左走了多少。total 是全部按钮的宽度，confirm 是“确认删除”的 */
export function restOffset(stage: SwipeStage, total: number, confirm: number): number {
  "worklet";
  return stage === "closed" ? 0 : stage === "open" ? -total : -confirm;
}

/** 从屏幕边缘开始的不响应 */
export function startsAtEdge(x: number, screen: number): boolean {
  "worklet";
  return x < EDGE || x > screen - EDGE;
}

/** 认出横滑时手指已经走了 moved，返回跟手从哪里算起 */
export function swipeStart(offset: number, moved: number): number {
  "worklet";
  return offset - Math.max(-SLOP, Math.min(SLOP, moved));
}

/** 手指走到 wanted 时这一行画在哪：不往右超出原位；没有删除时，滑过全部按钮以后越拉越紧 */
export function swipeOffset(wanted: number, total: number, canDelete: boolean): number {
  "worklet";
  const next = Math.min(0, wanted);
  const extra = next + total;
  return extra < 0 && !canDelete ? extra * RESISTANCE - total : next;
}

/** 滑过全部按钮的一半，松手就展开 */
export function pastHalf(wanted: number, total: number): boolean {
  "worklet";
  return -wanted > total / 2;
}

/** 滑到底了没有：过了这一行的六成，并且按钮全露出来以后又滑了 40 */
export function pastEnd(wanted: number, total: number, width: number): boolean {
  "worklet";
  return -wanted > Math.max(width * 0.6, total + 40);
}

export type SwipeReleaseParams = {
  /** 往左是负的 */
  velocity: number;
  /** 松手时有没有滑过一半 */
  half: boolean;
  /** 松手时有没有滑到底 */
  full: boolean;
};

/** 松手以后去哪。half、full 是松手时过没过一半、到没到底 */
export function swipeRelease({ velocity, half, full }: SwipeReleaseParams): SwipeStage {
  "worklet";
  const opening = Math.abs(velocity) > FLING ? velocity < 0 : half;
  return !opening ? "closed" : full ? "confirm" : "open";
}
