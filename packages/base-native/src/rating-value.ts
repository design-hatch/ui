// 评分里能算的部分。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 读屏上下调一档以后是几分；超出 1 到 max 的是 undefined：打过分以后只能改，不能退回未评分 */
export function steppedRating(value: number, by: 1 | -1, max: number): number | undefined {
  const next = value + by;
  return next >= 1 && next <= max ? next : undefined;
}
