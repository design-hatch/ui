/*
 * 浮层的排队：什么时候轮到下一个出现。只给 Overlay 用，不对外。
 *
 * 为什么要排队：iOS 上一个弹窗还没撤掉时，从同一个地方再弹另一个不会出现，之后也不会补上；
 * 前一个撤掉以后，它还会以看不见的样子盖住页面，整页点不动。
 * 所以 iOS 上最外层的浮层同一时间只有一个，后面的排队；写在浮层里面的从那个浮层上弹出，不用等外层。
 *
 * Android 上并排的能叠起来，只等正在离开的。不能也一个一个来：浮层没关就换页，旧页面还留着，
 * 它的浮层跟着看不见了、关不掉，一直等它的话，新页面的浮层都出不来。
 */

/** 在等的。free 是不用等开着的，只等正在离开的 */
const waiting = new Map<
  object,
  {
    /** 不用等开着的，只等正在离开的 */
    free: boolean;
    /** 轮到它时执行 */
    onTurn: () => void;
  }
>();

type Waiting = {
  /** 写在另一个浮层里面 */
  nested: boolean;
  /** 系统能把并排的叠起来，不用等开着的。Android 传真，iOS 传假 */
  stacks?: boolean;
  /** 轮到了就执行，可能马上执行 */
  onTurn: () => void;
};

/** 正在离开的浮层，每个浮层用自己的 key 代表 */
const leaving = new Set<object>();

/** 轮到了、还没撤完的那个最外层浮层。能叠起来时不记 */
let outermost: object | undefined;

export type WaitTurnParams = Waiting & {
  /** 前面那个最外层的还开着、不知道要等多久时调用一次。它正在离开时不调用 */
  onBlocked?: () => void;
};

/**
 * 要出现时调用，轮到了执行 onTurn，可能马上执行。返回的函数用来取消等待。
 * 所有的都等正在离开的撤完；最外层的（nested 为假）在不能叠的系统上，还要等前一个最外层的撤完。
 * 轮到以后不管有没有显示出来，都要调用 markGone，不然后面的出不来
 */
export function waitTurn(
  key: object,
  { nested, stacks = false, onTurn, onBlocked }: WaitTurnParams,
): () => void {
  const free = nested || stacks;
  if (!free && outermost && outermost !== key && !leaving.has(outermost)) onBlocked?.();

  const entry = { free, onTurn };
  waiting.set(key, entry);
  next();

  return () => {
    if (waiting.get(key) === entry) waiting.delete(key);
  };
}

/** 开始离开。撤完以后一定要调用 markGone，不然后面的都出不来 */
export function startLeaving(key: object) {
  leaving.add(key);
}

/** 离开到一半又打开了。正在等的继续等，到它下次撤完 */
export function cancelLeaving(key: object) {
  leaving.delete(key);
}

/** 已经不占屏幕：撤完了，或者轮到了却没有显示就被关掉。重复调用没有影响 */
export function markGone(key: object) {
  leaving.delete(key);
  if (outermost === key) outermost = undefined;
  next();
}

/** 按先后让能出现的出现 */
function next() {
  if (leaving.size > 0) return;

  for (const [key, { free, onTurn }] of [...waiting]) {
    if (!free) {
      if (outermost && outermost !== key) continue;
      outermost = key;
    }

    waiting.delete(key);
    onTurn();
  }
}
