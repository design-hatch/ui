import type { PressableProps } from "react-native";
import { usePressable } from "./pressable";
import { useToggle } from "./toggle";

export type SwitchOptions = {
  /** 现在是开还是关，由使用方保存 */
  value: boolean;
  /** 点了开关时调用，参数是要换成的值 */
  onValueChange?: (value: boolean) => void;
  /** 正在等结果，这时不能点 */
  loading?: boolean;
  /** 禁用：不能点。默认不禁用 */
  disabled?: boolean;
};

export type SwitchState = {
  /** 现在点了没有反应：禁用或正在等结果 */
  inactive: boolean;
  /** 展开到 Pressable 上，点按区域补到 48 */
  props: PressableProps;
};

/** 开关能不能点。规格见 docs/mobile/behavior.md */
export function useSwitch({
  value,
  onValueChange,
  loading = false,
  disabled = false,
}: SwitchOptions): SwitchState {
  const toggle = useToggle(value, (next) => onValueChange?.(next));
  return usePressable({ disabled, status: loading ? "loading" : "idle", onPress: toggle });
}
