/*
 * 气泡和箭头摆在哪里，放不下时怎么换到对面。
 *
 * 只有计算，不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。位置都按整个屏幕算，尺寸由组件库传。
 */

/**
 * 气泡在目标的哪一边。那一边放不下、对面放得下时，会自动换到对面
 *
 * - `top`：在目标上面，箭头朝下
 * - `bottom`：在目标下面，箭头朝上
 * - `left`：在目标左边，箭头朝右
 * - `right`：在目标右边，箭头朝左
 */
export type BubbleSide = "top" | "bottom" | "left" | "right";

/** 目标在屏幕上的位置和大小 */
export type BubbleTarget = {
  /** 左边离屏幕左边多远 */
  x: number;
  /** 上边离屏幕上边多远 */
  y: number;
  /** 目标的宽 */
  width: number;
  /** 目标的高 */
  height: number;
};

export type BubbleSize = {
  /** 宽 */
  width: number;
  /** 高 */
  height: number;
};

/** 气泡和箭头的尺寸，由组件库按自己的设计传 */
export type BubbleShape = {
  /** 箭头的尺寸 */
  arrow: {
    /** 箭头底边多长 */
    base: number;
    /** 箭头从底边到尖有多高 */
    height: number;
    /** 箭头伸进气泡多少，接缝处才不会露出细线 */
    overlap: number;
  };
  /** 箭头尖和目标之间留的空 */
  gap: number;
  /** 气泡离屏幕左右边缘至少多远 */
  margin: number;
  /** 箭头离气泡两头至少多远，用来避开圆角 */
  corner: number;
};

/** 离哪几条边多远 */
type Position = Partial<Record<BubbleSide, number>>;

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(Math.max(min, max), value));

/** 气泡和目标隔多远：箭头露在外面的部分加上空隙 */
const reachOf = ({ arrow, gap }: BubbleShape) => arrow.height - arrow.overlap + gap;

/** 在上下两边时，气泡最宽是屏幕减去两边的空；在左右两边时，按更宽的那一边算 */
export function bubbleWidest(
  side: BubbleSide,
  { x, width }: BubbleTarget,
  screen: Pick<BubbleSize, "width">,
  shape: BubbleShape,
): number {
  if (side === "top" || side === "bottom") return screen.width - shape.margin * 2;
  return Math.max(x, screen.width - x - width) - reachOf(shape) - shape.margin;
}

export type PlaceBubbleParams = {
  /** 想放在目标的哪一边 */
  wanted: BubbleSide;
  /** 目标在屏幕上的位置和大小 */
  target: BubbleTarget;
  /** 气泡的大小，量出来的 */
  bubble: BubbleSize;
  /** top、bottom 是上下的安全区 */
  screen: BubbleSize & {
    /** 屏幕上边的安全区 */
    top: number;
    /** 屏幕下边的安全区 */
    bottom: number;
  };
  /** 气泡和箭头的尺寸 */
  shape: BubbleShape;
};

export type PlaceBubbleResult = {
  /** 最后放在了哪一边，放不下时会和 wanted 相反 */
  side: BubbleSide;
  /** 气泡在屏幕上的位置 */
  bubble: Position;
  /** 箭头在气泡边上的位置 */
  arrow: Position;
};

/** 算出气泡放在哪里、箭头在气泡边上的哪个位置。想放的那一边放不下、对面放得下，就换到对面 */
export function placeBubble({
  wanted,
  target,
  bubble,
  screen,
  shape,
}: PlaceBubbleParams): PlaceBubbleResult {
  const { arrow, margin } = shape;
  const reach = reachOf(shape);
  const room: Record<BubbleSide, boolean> = {
    top: target.y - reach - bubble.height >= screen.top,
    bottom: target.y + target.height + reach + bubble.height <= screen.height - screen.bottom,
    left: target.x - reach - bubble.width >= margin,
    right: target.x + target.width + reach + bubble.width <= screen.width - margin,
  };
  const side = !room[wanted] && room[OPPOSITE[wanted]] ? OPPOSITE[wanted] : wanted;
  const vertical = side === "top" || side === "bottom";
  const middle = vertical ? target.x + target.width / 2 : target.y + target.height / 2;
  const length = vertical ? bubble.width : bubble.height;
  const start = vertical
    ? clamp(middle - length / 2, margin, screen.width - margin - length)
    : clamp(middle - length / 2, screen.top, screen.height - screen.bottom - length);
  // 一行高的气泡放不下两头的圆角，这时箭头就在正中间
  const corner = Math.min(shape.corner, (length - arrow.base) / 2);
  const along = clamp(middle - start - arrow.base / 2, corner, length - corner - arrow.base);
  const edge = {
    top: target.y - reach - bubble.height,
    bottom: target.y + target.height + reach,
    left: target.x - reach - bubble.width,
    right: target.x + target.width + reach,
  }[side];
  const out = { [OPPOSITE[side]]: arrow.overlap - arrow.height };
  return {
    side,
    bubble: vertical ? { left: start, top: edge } : { left: edge, top: start },
    arrow: vertical ? { left: along, ...out } : { top: along, ...out },
  };
}
