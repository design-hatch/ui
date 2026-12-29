import { useState } from "react";

const PREFIX = "remembered:";

function read<T>(key: string, valid: (value: unknown) => value is T): T | undefined {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(PREFIX + key) ?? "null");
    return valid(value) ? value : undefined;
  } catch {
    // 不让存的时候碰一下 localStorage 就报错；测试里没有浏览器
    return undefined;
  }
}

/**
 * 记到本机的选择：栏宽、检查器开没开、列表还是网格，下次打开还是这样。
 * valid 检查记下的还能不能用：以前的版本记的、被人改过的都可能不对，不对时用 initial
 */
export function useRemembered<T>(
  key: string,
  initial: T,
  valid: (value: unknown) => value is T,
): [value: T, setValue: (value: T) => void] {
  const [value, setValue] = useState(() => read(key, valid) ?? initial);
  return [
    value,
    (next) => {
      setValue(next);
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(next));
      } catch {
        // 存满了或者不让存：这次照样生效，只是下次不记得
      }
    },
  ];
}

/** 全部忘掉，回到设计稿画的样子 */
export function forgetRemembered() {
  try {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
  } catch {
    // 不让存，本来就没有记
  }
}
