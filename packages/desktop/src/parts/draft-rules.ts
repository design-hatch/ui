export type Edit<Value> = {
  /** 开始改之前的值，还没有时是 null */
  before: Value | null;
  /** 正在写的字。按 ↑↓ 加减时没有，跟着值走 */
  draft?: string;
  /** 写完了，认不出来，留着字标红 */
  wrong?: boolean;
  /** 上一次告诉外面的值 */
  sent?: Value;
};

// 能写字的色值、不透明度什么时候算数，Edit 是正在改、还没算数的一次。不碰页面，Node 能直接测

/** 外面的值变成 value 以后，还留不留正在改的。是自己刚告诉外面的就留；别处改了、换了选中的就不留，不能盖到新的上面 */
export const keepsEdit = <Value>({ sent }: Edit<Value>, value: Value | null) =>
  sent !== undefined && sent === value;

/**
 * 写完了，value 是外面现在的值。
 * found 是写的字认出来的值，要告诉外面；commit 是要记的那一步，和开始改之前一样就不记；wrong 是留着字标红
 */
export function settleEdit<Value>(
  { before, draft }: Edit<Value>,
  value: Value | null,
  read: (text: string) => Value | null,
  keepWrong: boolean,
) {
  const found = draft === undefined ? null : read(draft);
  // 认不出来时停在现在的值上：写满 6 位已经换了颜色，又多写了一个字，换过的那次也要记
  const end = found ?? value;
  return {
    found,
    commit: end === before ? null : end,
    wrong: found === null && keepWrong && Boolean(draft?.trim()),
  };
}
