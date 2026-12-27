"use client";

import {
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { isComposing } from "@/components/ui/lib";
import { type Edit, keepsEdit, settleEdit } from "@/components/ui/parts/draft-rules";
import { useAfterPress } from "@/components/ui/parts/use-after-press";
import { useLeaveOnPress } from "@/components/ui/parts/use-leave-on-press";

export type DraftOptions<Value extends string | number> = {
  /** 这个输入框的外框。按它外面的地方就算离开，写的先交出去 */
  box: RefObject<HTMLElement | null>;
  /** 还没有值时是 null */
  value: Value | null;
  /** 没在改时显示的字 */
  text: string;
  /** 把写的字认成值，认不出来是 null */
  read: (text: string) => Value | null;
  /** 写成这样就马上用上，不等离开。不写时按回车、离开才用。开始写时是 null 的也等离开，不然 Esc 换不回去 */
  complete?: (text: string) => boolean;
  /** 能按 ↑↓ 加减时写，by 是 1 或 -1，按住 Shift 是 10 或 -10。松开才记一步 */
  move?: (from: Value, by: number) => Value;
  /** 认不出来时把字留着，让外面标红。不写时换回原来的 */
  keepWrong?: boolean;
  onChange: (value: Value) => void;
  /** 按回车、离开、松开 ↑↓ 时，值和开始改之前不一样才触发 */
  onCommit?: (value: Value) => void;
};

/**
 * 能写字的色值、不透明度：写的时候字归它管，按回车或离开时才认，按 Esc 换回开始改之前的。
 * 还没离开就整个被拿掉的，写的也算数。input 里的几样都写在 <input> 上
 */
export function useDraft<Value extends string | number>(options: DraftOptions<Value>) {
  const { box, value, text, read, complete, move, keepWrong = false, onChange, onCommit } = options;
  const [edit, setEdit] = useState<Edit<Value>>();
  /** 和 edit 一样，不用等重新画完就是最新的：同一下里又是回车又是被拿掉，只能算一次 */
  const work = useRef(edit);
  const put = (next: Edit<Value> | undefined) => {
    work.current = next;
    setEdit(next);
  };
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (edit && !keepsEdit(edit, value)) setEdit(undefined);
  }
  useLayoutEffect(() => {
    work.current = edit;
  }, [edit]);

  const afterPress = useAfterPress();
  useLeaveOnPress(box);

  const send = (next: Value) => {
    if (next !== value) onChange(next);
  };
  const settle = () => {
    const now = work.current;
    if (!now) return;
    const { found, commit, wrong } = settleEdit(now, value, read, keepWrong);
    const kept = wrong ? { ...now, before: value } : undefined;
    put(kept);
    if (found !== null) send(found);
    if (commit !== null) onCommit?.(commit);
    if (kept && !kept.wrong)
      afterPress(() => {
        // 等的这一会儿里又接着写、换了选中的，就不标了
        if (work.current === kept) put({ ...kept, wrong: true });
      });
  };
  const latest = useRef(settle);
  useEffect(() => {
    latest.current = settle;
  });
  // 收起浮层、取消选中时，输入框直接没了，收不到 onBlur
  useEffect(() => () => latest.current(), []);

  return {
    wrong: edit?.wrong ?? false,
    /** 不要写了一半的字，表单重置时用 */
    drop: () => put(undefined),
    input: {
      value: edit?.draft ?? text,
      onValueChange: (next: string) => {
        const { before, sent } = work.current ?? { before: value };
        const full = before !== null && complete?.(next) ? read(next) : null;
        put({ before, draft: next, sent: full ?? sent });
        if (full !== null) send(full);
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (isComposing(event)) return;
        const now = work.current;
        if (event.key === "Enter" && now?.draft !== undefined) {
          // 只确认写的值，不提交表单
          event.preventDefault();
          settle();
        }
        if (event.key === "Escape" && now) {
          // 先放弃写的字，再按一次才轮到外面的浮层
          event.stopPropagation();
          put(undefined);
          if (now.before !== null) send(now.before);
        }
        const by = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
        if (!move || by === 0) return;
        event.preventDefault();
        const from = (now?.draft === undefined ? null : read(now.draft)) ?? value;
        if (from === null) return;
        const next = move(from, event.shiftKey ? by * 10 : by);
        put({ before: now ? now.before : value, sent: next });
        send(next);
      },
      onKeyUp: ({ key }: KeyboardEvent) => {
        // 写了一半的不算，那个等回车或离开
        if ((key === "ArrowUp" || key === "ArrowDown") && work.current?.draft === undefined)
          settle();
      },
      onBlur: () => {
        // 切到别的应用去抄色值，不算写完
        if (document.hasFocus()) settle();
      },
    },
  };
}
