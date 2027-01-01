/*
 * 搜索框的部件：什么时候出现清除和取消、点了做什么。规格见 docs/mobile/behavior.md。
 *
 * 整个引进来用：import * as Search from "@ui/base-native/search-field"，写成 <Search.Root>、<Search.Box>。
 * 部件不带样式，也不定怎么排，摆放、图标和动画都由组件库写。各部件自己管的属性不能从外面传。
 */

import { createContext, use } from "react";
import { ActionButton, type ActionProps } from "./internal/action-button";
import { InputContext, type PartsChildren, renderParts } from "./internal/input-parts";
import { type TextInputOptions, useTextInput } from "./internal/use-text-input";

export type { ActionProps } from "./internal/action-button";
export { Box, type BoxProps } from "./internal/input-parts";
export { Input, type InputProps } from "./text-input";

export type SearchState = {
  /** 正在输入 */
  focused: boolean;
  /** 该显示清除：有字，并且能改。Clear 已经按它显示 */
  clearable: boolean;
  /** 该显示取消：正在输入，并且旁边要有“取消” */
  cancelling: boolean;
  /** 清空以后接着输入 */
  clear: () => void;
  /** 清空文字、收起键盘，再通知使用方 */
  cancel: () => void;
};

const SearchContext = createContext<SearchState | null>(null);

/** 搜索框现在的状态。Root 里面单独写的组件用它，例如“取消”的动画 */
export function useSearch(): SearchState {
  const search = use(SearchContext);
  if (!search) throw new Error("搜索框的部件要写在 Root 里面");
  return search;
}

export type RootProps = Pick<
  TextInputOptions,
  "value" | "onChangeText" | "disabled" | "autoFocus" | "onFocus" | "onBlur"
> & {
  /** 旁边有没有“取消”。默认有 */
  cancelable?: boolean;
  /** 点“取消”时先清空文字、收起键盘，再调用它 */
  onCancel?: () => void;
  /** 下面几个部件，怎么排都行。写成函数时参数是 SearchState */
  children: PartsChildren<SearchState>;
};

/** 最外面，管文字和焦点，自己不画任何东西 */
export function Root({ cancelable = true, onCancel, children, ...options }: RootProps) {
  const input = useTextInput(options);
  const { onChangeText } = options;
  const search: SearchState = {
    focused: input.focused,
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
  return (
    <SearchContext value={search}>
      <InputContext value={input}>{renderParts(children, search)}</InputContext>
    </SearchContext>
  );
}

/** 清除按钮，有字并且能改时才出现 */
export function Clear(props: ActionProps) {
  const { clearable, clear } = useSearch();
  return clearable ? <ActionButton {...props} onPress={clear} /> : null;
}

/** 取消按钮。一直都在，离开时要放动画，所以由组件库看 useSearch 的 cancelling 决定什么时候放它 */
export function Cancel(props: ActionProps) {
  const { cancel } = useSearch();
  return <ActionButton {...props} onPress={cancel} />;
}
