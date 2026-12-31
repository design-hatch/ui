import { clamp } from "../../internal/range";

// 数字步进器里能算的部分。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 输入框里打的字只留数字 */
export function digitsOf(text: string): string {
  return text.replace(/\D/g, "");
}

/** 输到一半的 draft 算成几：超出范围的收回来；还没改过（null）或清空了，是原来的 value */
export function committedValue(
  draft: string | null,
  value: number,
  min: number,
  max: number,
): number {
  return draft ? clamp(Number(draft), min, max) : value;
}
