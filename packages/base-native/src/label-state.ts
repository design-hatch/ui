// 输入里能算的部分。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 读屏念的名字，“必填”跟在标签后面一起念。选择框这类没有输入框的直接用它 */
export function spokenLabel(label: string, requirement?: string): string {
  return requirement ? `${label}，${requirement}` : label;
}

/** collapsed 是按什么判断的。active 是正在填，选择框这类没有输入框的传“正在选” */
export type LabelState = {
  empty: boolean;
  active: boolean;
  error?: string;
  disabled?: boolean;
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
