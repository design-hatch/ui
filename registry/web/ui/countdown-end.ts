type Watch = (end: number, left: number) => boolean;

/**
 * 倒计时每看一次钟就问一次：现在要不要执行 onEnd。
 * 之前在倒数、这次到点了才要，截止时间换成已经过去的也算；打开时已经结束的不算。
 * 同一个截止时间只执行一次，到点后校准出来还剩一秒、又倒数一遍时不再执行
 */
export function watchEnd(): Watch {
  let counting = false;
  let done: number | undefined;
  return (end, left) => {
    const reached = counting && left === 0 && end !== done;
    counting = left > 0;
    if (reached) done = end;
    return reached;
  };
}
