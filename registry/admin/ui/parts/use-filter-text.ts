"use client";

import { type CompositionEvent, type FormEvent, useState } from "react";

/**
 * 在手上的选项里找：打字时马上筛，不等停顿。拼音还没选完时不动，免得列表跟着字母乱跳。
 * field 传给 SearchField，query 用来筛
 */
export function useFilterText() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  return {
    query,
    /** 框里的字已经用来筛过了 */
    settled: text === query,
    settle: () => setQuery(text),
    field: {
      value: text,
      onValueChange: (next: string) => {
        setText(next);
        // 刚打字就清空时，搜索框不会再告诉一次
        if (next === "") setQuery("");
      },
      onInput: (event: FormEvent<HTMLInputElement>) => {
        if (!(event.nativeEvent as InputEvent).isComposing) setQuery(event.currentTarget.value);
      },
      onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) =>
        setQuery(event.currentTarget.value),
      // 点清除，由搜索框自己告诉
      onSearch: setQuery,
    },
  };
}
