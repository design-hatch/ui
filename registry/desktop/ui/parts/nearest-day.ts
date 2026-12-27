type IsDisabled = (day: string) => boolean;

/**
 * 日历里按 Page Down、End 这些键时落在哪一天：从排好先后的日子里，找离 wanted 最近的能选的，
 * 一样近时要前面的，一天都不能选时是 null。不依赖界面，测试直接加载这个文件
 */
export function nearestDay(
  days: readonly string[],
  wanted: string,
  isDisabled: IsDisabled,
): string | null {
  const last = days.length - 1;
  const goal = days.findIndex((day) => day >= wanted);
  const at = goal < 0 ? last : goal;
  for (let far = 0; far <= last; far++) {
    for (const day of [days[at - far], days[at + far]])
      if (day !== undefined && !isDisabled(day)) return day;
  }
  return null;
}
