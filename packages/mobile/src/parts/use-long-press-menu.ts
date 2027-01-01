import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import { Keyboard, type View } from "react-native";
import { type LongPressGesture, useLongPressGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import { useMenuChoice } from "@ui/base-native/menu-choice";
import type { Box } from "./menu-position";
import { closeOpenRow } from "@ui/base-native/open-row";

export { type Box, type MenuAlign, type MenuSize, menuPosition } from "./menu-position";

export type LongPressMenuOptions = {
  /** 禁用：长按不弹菜单。默认不禁用 */
  disabled?: boolean;
  /** 一开始就打开菜单，用来告诉用户这里能长按 */
  defaultOpen?: boolean;
  /** 长按到了、菜单要弹出时调用，组件在这里震一下 */
  onLongPress?: () => void;
};

export type LongPressMenu = {
  /** 接在条目外面那一层上 */
  gesture: LongPressGesture;
  /** 写在同一层 View 上，量条目在屏幕上的位置。那一层要写 collapsable={false} */
  ref: RefObject<ComponentRef<typeof View> | null>;
  /** 菜单是不是开着，传给 Overlay 的 visible */
  visible: boolean;
  /** 条目在屏幕上的位置，第一次打开以后才有 */
  target: Box | null;
  /** 收起菜单，什么都不选。传给 Overlay 的 onDismiss */
  close: () => void;
  /** 选中一项：先收菜单，收完再执行。正在收起时又选了别的，只算第一次 */
  choose: (run: () => void) => void;
  /** 写在 Overlay 的 onClosed 上，执行选中的那一项 */
  onClosed: () => void;
};

/** 长按条目弹出菜单：什么时候弹、选中以后什么时候执行。规格见 docs/mobile/behavior.md */
export function useLongPressMenu({
  disabled = false,
  defaultOpen = false,
  onLongPress,
}: LongPressMenuOptions): LongPressMenu {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [visible, setVisible] = useState(false);
  const [target, setTarget] = useState<Box | null>(null);
  const close = () => setVisible(false);
  const { choose, onClosed } = useMenuChoice({ visible, onClose: close });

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

  return {
    gesture,
    ref,
    visible,
    target,
    close,
    choose,
    onClosed,
  };
}
