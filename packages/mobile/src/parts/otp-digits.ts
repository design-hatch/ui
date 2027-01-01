/*
 * 验证码输入框对填进来的文字怎么处理。
 *
 * 只有计算，不含界面，也不引用会在 Node 里加载不了的包，所以 test/ 里能直接测。
 */

/** 粘贴的内容可能带空格或文字：只取数字，最多 length 位 */
export function otpDigits(text: string, length: number): string {
  return text.replace(/\D/g, "").slice(0, length);
}
