/*
 * 滚轮的每一行在哪、松手以后停在哪一项、怎么减速。
 *
 * 只有计算，test/ 里直接测。手势回调里也要调用，所以回调用到的函数都要写 "worklet"。
 * 位置都按“第几项”算，不是像素，停下来是整数。
 */

import { clamp } from "../../internal/range";

/**
 * 不管有多少项，只画这么几行，滚出去的从另一头再进来。
 * 看得见的只有 5 行，两头多备几行：换字要等 React，滚得快时来不及，会露出旧的字
 */
export const SLOTS = 15;

/** 每一行画多高：选中的一行、旁边的一行、再旁边的一行。上下对称，一共看得见 5 行 */
export type WheelRows = readonly [number, number, number];

/** 松手以后减速有多快，越大停得越快 */
const FRICTION = 4;
/** 快滚到头时最多刹这么急 */
const MAX_FRICTION = 12;
/** 手指挪动不到这么多算点按 */
const TAP = 4;

/** 第 slot 行现在轮到哪一项 */
export function itemAt(slot: number, position: number): number {
  "worklet";
  return slot + SLOTS * Math.round((position - slot) / SLOTS);
}

export function wheelHeight([middle, near, far]: WheelRows): number {
  return middle + (near + far) * 2;
}

/** 离中间 0、1、2、3 行时，这一行的中间离滚轮中间多远。第 3 行已经在外面 */
export function rowOffsets([middle, near, far]: WheelRows): readonly number[] {
  const first = (middle + near) / 2;
  const second = first + (near + far) / 2;
  return [0, first, second, second + far];
}

/** 点在离滚轮中间 away 远的地方，是中间往下第几行，往上是负的 */
export function rowUnder(away: number, [middle, near]: WheelRows): number {
  "worklet";
  const distance = Math.abs(away);
  const rows = distance < middle / 2 ? 0 : distance < middle / 2 + near ? 1 : 2;
  return Math.sign(away) * rows;
}

export type WheelLandingParams = {
  /** 按下时滚到了哪里 */
  grabbed: number;
  /** 手指最远离开按下的地方多少 */
  travel: number;
  /** 按下时手指在哪一行上，来自 rowUnder */
  row: number;
  /** 松手时滚到了哪里 */
  position: number;
  /** 松手时每秒滚几行 */
  speed: number;
  /** 最后一项是第几项 */
  last: number;
};

export type WheelLandingResult = {
  /** 停在第几项 */
  to: number;
  /** 这一下是点按，不是拖动 */
  tapped: boolean;
};

/** 松手以后停在哪一项。没在滚的时候点一下，选中点到的那一行；拖了、甩了就按速度滑一段 */
export function wheelLanding({
  grabbed,
  travel,
  row,
  position,
  speed,
  last,
}: WheelLandingParams): WheelLandingResult {
  "worklet";
  const tapped = travel < TAP && Number.isInteger(grabbed);
  const landing = tapped ? grabbed + row : position + speed / FRICTION;
  return { to: clamp(Math.round(landing), 0, last), tapped };
}

export type WheelSpinResult =
  | {
      /** 减速有多快，越大停得越快 */
      friction: number;
      /** 滑几秒停下 */
      seconds: number;
    }
  | undefined;

/**
 * 松手后滑到 to 要减速多快、滑几秒，开头接着手指的速度。
 * 剩下不到一行，或者要往回走时返回 undefined，直接归位
 */
export function wheelSpin(distance: number, speed: number, rowHeight: number): WheelSpinResult {
  "worklet";
  if (Math.abs(distance) < 1 || distance * speed <= 0) return undefined;
  const friction = clamp(speed / distance, FRICTION, MAX_FRICTION);
  // 还差半个点时当作停下
  return { friction, seconds: Math.log(Math.abs(distance) * rowHeight * 2) / friction };
}
