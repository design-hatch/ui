/*
 * 浮层告诉里面内容的几件事：外面还开着没有、自己还开着没有、现在能不能弹出键盘。
 *
 * 只给基础库自己用，不对外。应用要包住导航库管的一页，用 overlay.tsx 的 OverlayScope；
 * 组件要一出现就开始输入，用 keyboard.ts 的 useAutoFocus。
 */

import { createContext, useCallback, useContext, useMemo, useState } from "react";

export type OverlayOuter = {
  /** 外面关了，里面的浮层跟着关 */
  open: boolean;
  /** 外面有没有浮层。iOS 上最外层的要一个一个来，写在浮层里面的不用等外层 */
  nested: boolean;
  /** 里面还有几个没撤完的。里面的撤完了，外面才能撤 */
  setInner: (update: (count: number) => number) => void;
};

/** 浮层外面是什么：另一个浮层，或者标签页里的一页。外面关了或者换走了，里面的浮层跟着收起来 */
export const OuterContext = createContext<OverlayOuter>({
  open: true,
  nested: false,
  setInner: () => {},
});

/**
 * 所在的浮层现在还开着没有，由 Overlay 提供。
 * 给的是函数，不是值：离开的时候里面的内容不再更新，要在用到的那一刻现问。不在 Overlay 里面的当作一直开着
 */
export const OverlayOpenContext = createContext<() => boolean>(() => true);

/**
 * 输入框所在的窗口现在能不能弹出键盘。浮层是一个单独的窗口，在 Android 上刚出现时还弹不出来，
 * useAutoFocus 等到能弹了再聚焦。默认是 true：直接写在页面里的输入框随时能弹，只有浮层会传别的值
 */
export const KeyboardReadyContext = createContext(true);

export type OverlayScopeResult = {
  /** 传给 OuterContext，里面的浮层据此知道外面还开没开 */
  scope: OverlayOuter;
  /** 里面还有浮层没撤完，这时不能把这一页设成不显示 */
  busy: boolean;
};

/**
 * 换页以后还留着、只是不画的一页：active 变成假时，里面的浮层都收起来，换回来时还没关的再出现。
 * 不收的话，它们看不见了却还占着位置，iOS 上别的页面的浮层出不来。
 * scope 传给 OuterContext；busy 是真时还有浮层没撤完，这时不能把这一页设成不显示：iOS 上窗口会跟着被拿掉，等不到撤完的通知
 */
export function useOverlayScope(active: boolean): OverlayScopeResult {
  const { open, nested, setInner: setOuterInner } = useContext(OuterContext);
  const [inner, setCount] = useState(0);

  const setInner = useCallback<OverlayOuter["setInner"]>(
    (update) => {
      setCount(update);
      setOuterInner(update);
    },
    [setOuterInner],
  );

  const scope = useMemo(
    () => ({ open: open && active, nested, setInner }),
    [open, active, nested, setInner],
  );

  return { scope, busy: inner > 0 };
}
