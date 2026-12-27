"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { isComposing } from "@/components/ui/lib";

export type DraftOptions<Value extends string | number> = {
  /** 还没有值时是 null */
  value: Value | null;
  /** 没在改时显示的字 */
  text: string;
  /** 把写的字认成值，认不出来是 null */
  read: (text: string) => Value | null;
  /** 写成这样就马上用上，不等离开。不写时按回车、离开才用 */
  complete?: (text: string) => boolean;
  /** 认不出来时把字留着，让外面标红。不写时换回原来的 */
  keepWrong?: boolean;
  onChange: (value: Value) => void;
  /** 按回车或离开时，值和开始改之前不一样才触发 */
  onCommit?: (value: Value) => void;
};

/**
 * 能写字的色值、不透明度：写的时候字归它管，按回车或离开时才认，按 Esc 换回开始改之前的。
 * input 里的几样都写在 <input> 上
 */
export function useDraft<Value extends string | number>({
  value,
  text,
  read,
  complete,
  keepWrong = false,
  onChange,
  onCommit,
}: DraftOptions<Value>) {
  /** 正在写的字。没在写时是 undefined，跟着值走 */
  const [draft, setDraft] = useState<string>();
  const [wrong, setWrong] = useState(false);
  /** 开始改之前的值 */
  const before = useRef<Value | null>(null);

  const drop = () => {
    setDraft(undefined);
    setWrong(false);
  };
  // 别处改了值，例如拖了滑块，就不留着刚才写的字
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (draft !== undefined && read(draft) !== value) drop();
  }

  const settle = () => {
    if (draft === undefined) return;
    const next = read(draft);
    if (next === null && keepWrong && draft.trim() !== "") {
      setWrong(true);
      return;
    }
    drop();
    if (next === null) return;
    if (next !== value) onChange(next);
    if (next !== before.current) onCommit?.(next);
    before.current = next;
  };

  return {
    wrong,
    /** 不要写了一半的字，表单重置时用 */
    drop,
    input: {
      value: draft ?? text,
      onValueChange: (next: string) => {
        if (draft === undefined) before.current = value;
        setDraft(next);
        setWrong(false);
        const color = complete?.(next) ? read(next) : null;
        if (color !== null && color !== value) onChange(color);
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (isComposing(event)) return;
        if (event.key === "Enter" && draft !== undefined) {
          // 只确认写的值，不提交表单
          event.preventDefault();
          settle();
        }
        if (event.key === "Escape" && draft !== undefined) {
          // 先放弃写的字，再按一次才轮到外面的浮层
          event.stopPropagation();
          drop();
          if (before.current !== null && before.current !== value) onChange(before.current);
        }
      },
      onBlur: () => {
        // 切到别的应用去抄色值，不算写完
        if (document.hasFocus()) settle();
      },
    },
  };
}
