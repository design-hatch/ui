/*
 * 输入框的标签什么时候收在输入的位置上，什么时候让开。
 *
 * 只有计算，不含界面，也不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。画标签由组件库做。
 */

/** collapsed 是按什么判断的。active 是正在填，选择框这类没有输入框的传“正在选” */
export type LabelState = {
  /** 还没填内容 */
  empty: boolean;
  /** 正在填。选择框这类没有输入框的，传“正在选” */
  active: boolean;
  /** 出错的原因。传了就算出错，这里不显示它 */
  error?: string;
  /** 禁用，不能填。默认不禁用 */
  disabled?: boolean;
  /** 提示文字。出错或禁用时，标签要给它让出位置 */
  placeholder?: string;
};

/**
 * 标签是不是留在输入的位置上当提示文字：没填，也没在填。出错或禁用又有提示文字时不留，位置让给提示文字。
 * 选择框没有输入框，用不了 useTextInput，直接用它
 */
export function isLabelCollapsed({
  empty,
  active,
  error,
  disabled,
  placeholder,
}: LabelState): boolean {
  return empty && !active && !((error || disabled) && placeholder);
}
