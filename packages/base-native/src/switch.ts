import type { PressableProps } from "react-native";
import { usePressable } from "./pressable";
import { useToggle } from "./toggle";

export type SwitchOptions = {
  value: boolean;
  onValueChange?: (value: boolean) => void;
  /** 读屏念的名字 */
  label: string;
  /** 正在等结果，这时不能点 */
  loading?: boolean;
  disabled?: boolean;
};

export type SwitchState = {
  /** 现在点了没有反应：禁用或正在等结果 */
  inactive: boolean;
  /** 展开到 Pressable 上：读屏念成开关和开没开，点按区域补到 48 */
  props: PressableProps;
};

/** 开关能不能点、读屏怎么念。规格见 docs/mobile/behavior.md */
export function useSwitch({
  value,
  onValueChange,
  label,
  loading = false,
  disabled = false,
}: SwitchOptions): SwitchState {
  const toggle = useToggle(value, (next) => onValueChange?.(next));
  const { inactive, props } = usePressable({
    label,
    role: "switch",
    disabled,
    status: loading ? "loading" : "idle",
    onPress: toggle,
  });
  return {
    inactive,
    props: { ...props, accessibilityState: { ...props.accessibilityState, checked: value } },
  };
}
