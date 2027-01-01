import { type ComponentRef, type ReactNode, useRef } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKeyboardOverlap } from "@ui/base-native/keyboard";
import { useSides } from "./use-sides";

export type StateAreaProps = {
  /** 整页状态，一般是一个 PageState */
  children: ReactNode;
};

/**
 * 顶部栏下面剩余的地方，里面放整页状态 PageState，停在中间偏上：底部除了安全区再多留 48。
 * 键盘开着时停在键盘上面，按钮不会被挡住
 */
export function StateArea({ children }: StateAreaProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const keyboard = useKeyboardOverlap(ref, true);
  return (
    <View
      ref={ref}
      className="flex-1 justify-center"
      style={{ ...sides, paddingBottom: keyboard || insets.bottom + 48 }}
    >
      {children}
    </View>
  );
}
