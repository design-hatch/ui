import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import { Keyboard, type View } from "react-native";
import { type LongPressGesture, useLongPressGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import type { Box } from "./menu-place";
import { closeOpenRow } from "./open-row";
import type { RowAction } from "./row-actions";

export { type Box, type MenuAlign, type MenuSize, placeMenu } from "./menu-place";

export type LongPressMenuOptions = {
  disabled?: boolean;
  /** 一开始就打开菜单，用来告诉用户这里能长按 */
  defaultOpen?: boolean;
  /** 长按到了、菜单要弹出时调用，组件库在这里震一下。读屏打开的不算 */
  onLongPress?: () => void;
  /** 读屏操作的名字，例如“更多操作” */
  label: string;
};

export type LongPressMenu = {
  /** 接在条目外面那一层上 */
  gesture: LongPressGesture;
  /** 写在同一层 View 上，量条目在屏幕上的位置。那一层要写 collapsable={false} */
  ref: RefObject<ComponentRef<typeof View> | null>;
  visible: boolean;
  /** 条目在屏幕上的位置，第一次打开以后才有 */
  target: Box | null;
  close: () => void;
  /** 选中一项：先收菜单，收完再执行。正在收起时又选了别的，只算第一次 */
  choose: (run: () => void) => void;
  /** 写在 Overlay 的 onClosed 上，执行选中的那一项 */
  onClosed: () => void;
  /** 传给包住条目的 RowActions，读屏用它打开菜单 */
  rowActions: readonly RowAction[];
};

/** 长按条目弹出菜单：什么时候弹、选中以后什么时候执行。规格见 docs/mobile/behavior.md */
export function useLongPressMenu({
  disabled = false,
  defaultOpen = false,
  onLongPress,
  label,
}: LongPressMenuOptions): LongPressMenu {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [visible, setVisible] = useState(false);
  const [target, setTarget] = useState<Box | null>(null);
  // 选中的操作等菜单收完再执行：它可能要弹系统的分享面板，那些不会自己排队
  const chosen = useRef<(() => void) | null>(null);

  const open = () => {
    closeOpenRow();
    const show = () =>
      ref.current?.measureInWindow((x, y, width, height) => {
        setTarget({ x, y, width, height });
        setVisible(true);
      });
    if (!Keyboard.isVisible()) {
      show();
      return;
    }
    // 弹窗一出来系统就会收起键盘，聊天页的列表跟着下移，亮起的条目和原来那条就对不上。先收键盘，停稳了再量
    const hidden = Keyboard.addListener("keyboardDidHide", () => {
      hidden.remove();
      requestAnimationFrame(show);
    });
    Keyboard.dismiss();
  };
  const opened = useRef(!defaultOpen);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    open();
  });

  const press = () => {
    onLongPress?.();
    open();
  };
  const gesture = useLongPressGesture({
    enabled: !disabled,
    onActivate: () => {
      "worklet";
      scheduleOnRN(press);
    },
  });

  const close = () => setVisible(false);
  return {
    gesture,
    ref,
    visible,
    target,
    close,
    choose: (run) => {
      if (chosen.current) return;
      chosen.current = run;
      close();
    },
    onClosed: () => {
      const run = chosen.current;
      chosen.current = null;
      run?.();
    },
    rowActions: disabled ? [] : [{ name: "longpress", label, onPress: open }],
  };
}
