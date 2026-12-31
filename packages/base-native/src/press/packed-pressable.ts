import { type PressableOptions, type PressableState, usePressable } from "./pressable";

/**
 * 左右紧挨着的一排控件，例如分段控件的每一段、日历的一天：和 usePressable 一样，只是点按区域只补上下，
 * 左右补了会伸进旁边那一个。规格见 docs/mobile/behavior.md
 */
export function usePackedPressable(options: PressableOptions): PressableState {
  const button = usePressable(options);
  const slop = button.props.hitSlop;
  return {
    ...button,
    props: {
      ...button.props,
      hitSlop: typeof slop === "object" && slop ? { top: slop.top, bottom: slop.bottom } : slop,
    },
  };
}
