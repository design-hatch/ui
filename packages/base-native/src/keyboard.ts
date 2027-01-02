import { type ComponentRef, type RefObject, useContext, useEffect, useState } from "react";
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  type KeyboardMetrics,
  LayoutAnimation,
  Platform,
  type TextInput,
  type View,
} from "react-native";
import { KeyboardReadyContext } from "./internal/overlay-context";

type ViewRef = RefObject<ComponentRef<typeof View> | null>;
type TextInputRef = RefObject<ComponentRef<typeof TextInput> | null>;

/**
 * 屏幕上是不是真的有键盘。iOS 有时没有键盘也发“键盘出现”事件，照着让位会空出一截：
 * - 转屏、折叠屏开合时，带的是变化前的位置，底边对不上现在的屏幕底
 * - 打开辅助功能里的“首选交叉淡出过渡效果”后，带的位置是 0
 * Android 没有这个问题
 */
export function isKeyboardOpen({ screenY, height }: KeyboardMetrics): boolean {
  if (Platform.OS !== "ios") return true;
  return screenY > 0 && screenY + height >= Dimensions.get("window").height - 1;
}

/**
 * 键盘盖住这一块多高，没盖住是 0；变化时和键盘一起移动。固定在页面底部的栏用它让开键盘。
 * 按屏幕上的位置算。不用 KeyboardAvoidingView：它按父级里的位置算，父级不从屏幕顶部开始时会少让一截
 */
export function useKeyboardOverlap(ref: ViewRef, enabled: boolean): number {
  const [overlap, setOverlap] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    const change = (next: number, duration = 0) => {
      // Android 不给时长，键盘出来以后直接到位
      if (duration > 0) {
        LayoutAnimation.configureNext({ duration, update: { duration, type: "keyboard" } });
      }

      setOverlap(next);
    };

    const ios = Platform.OS === "ios";
    const cover = (keyboard: KeyboardMetrics, duration?: number) => {
      ref.current?.measureInWindow((_x, y, _width, height) => {
        const over = isKeyboardOpen(keyboard) ? y + height - keyboard.screenY : 0;
        change(Math.max(0, over), duration);
      });
    };

    const shown = Keyboard.addListener(
      ios ? "keyboardWillShow" : "keyboardDidShow",
      ({ endCoordinates, duration }: KeyboardEvent) => cover(endCoordinates, duration),
    );
    const hidden = Keyboard.addListener(
      ios ? "keyboardWillHide" : "keyboardDidHide",
      ({ duration }: KeyboardEvent) => change(0, duration),
    );

    // 出现时键盘已经开着
    const current = Keyboard.metrics();
    if (current) cover(current);

    return () => {
      shown.remove();
      hidden.remove();
      setOverlap(0);
    };
  }, [ref, enabled]);

  return overlap;
}

/**
 * 让输入框一出现就开始输入，在浮层里也能弹出键盘。返回值传给 TextInput 的 autoFocus。
 *
 * 聚焦有两种做法，看输入框出现时能不能弹键盘（KeyboardReadyContext）：
 * - 能弹：返回 true，交给系统的 autoFocus
 * - 还不能弹（Android 上浮层刚出现时）：返回 false，等能弹了在这里调用 focus()。
 *   这时交给系统的话，只有光标，没有键盘
 */
export function useAutoFocus(ref: TextInputRef, autoFocus = false): boolean {
  const ready = useContext(KeyboardReadyContext);

  // 用哪种做法在出现时定下来，之后不变：ready 过一会儿会变成 true，那时仍然要由这里聚焦
  const [focusLater] = useState(autoFocus && !ready);

  useEffect(() => {
    if (focusLater && ready) ref.current?.focus();
  }, [focusLater, ready, ref]);

  return autoFocus && !focusLater;
}
