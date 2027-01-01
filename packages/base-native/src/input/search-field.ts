import { type TextInputOptions, type TextInputState, useTextInput } from "./text-input";

export type SearchFieldOptions = Pick<
  TextInputOptions,
  "value" | "onChangeText" | "disabled" | "autoFocus" | "onFocus" | "onBlur"
> & {
  /** 旁边有没有“取消” */
  cancelable: boolean;
  /** 点“取消”时先清空文字、收起键盘，再调用它 */
  onCancel?: () => void;
};

export type SearchFieldState = {
  /** box 展开到框上，field 展开到输入框上 */
  input: TextInputState;
  /** 显示清除：有字，并且能改 */
  clearable: boolean;
  /** 显示取消：正在输入 */
  cancelling: boolean;
  /** 清空以后接着输入 */
  clear: () => void;
  /** 取消搜索：清空文字、收起键盘，再通知使用方 */
  cancel: () => void;
};

/** 搜索框什么时候出现清除和取消、点了做什么。规格见 docs/mobile/behavior.md */
export function useSearchField({
  cancelable,
  onCancel,
  ...options
}: SearchFieldOptions): SearchFieldState {
  const input = useTextInput(options);
  const { onChangeText } = options;
  return {
    input,
    clearable: !input.empty && input.editable,
    cancelling: input.focused && cancelable,
    clear: () => {
      onChangeText?.("");
      input.focus();
    },
    cancel: () => {
      onChangeText?.("");
      input.blur();
      onCancel?.();
    },
  };
}
