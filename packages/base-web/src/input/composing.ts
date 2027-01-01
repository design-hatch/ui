import type { KeyboardEvent } from "react";

/** 这次按键归输入法：拼音还没选完，回车和 Esc 不能当成提交、取消。Safari 选完才发按键，只能看 229 */
export const isComposing = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;
