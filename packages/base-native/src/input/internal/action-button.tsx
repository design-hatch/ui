/*
 * 输入部件里自带动作的按钮，例如清除、加减。
 *
 * 只在基础库里用，不对外。
 */

import { Pressable, type PressableProps } from "react-native";
import { usePressable } from "../../press/pressable";

/** 自带动作的按钮的属性。点了做什么、能不能点由部件自己定；点按区域补到 48，要自己定时传 hitSlop */
export type ActionProps = Omit<PressableProps, "onPress" | "disabled">;

type ActionButtonProps = ActionProps & {
  /** 点按时调用 */
  onPress: () => void;
  /** 禁用：点了没有反应。默认不禁用 */
  disabled?: boolean;
};

export function ActionButton({ onPress, disabled, onLayout, ...props }: ActionButtonProps) {
  const button = usePressable({ onPress, disabled });
  return (
    <Pressable
      {...button.props}
      {...props}
      onLayout={(event) => {
        button.props.onLayout?.(event);
        onLayout?.(event);
      }}
    />
  );
}
