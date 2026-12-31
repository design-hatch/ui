// 验证码里能算的部分。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 粘贴的内容可能带空格或文字：只取数字，最多 length 位 */
export function otpDigits(text: string, length: number): string {
  return text.replace(/\D/g, "").slice(0, length);
}
