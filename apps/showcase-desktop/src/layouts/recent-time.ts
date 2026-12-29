// 时间都写成 2026-12-23 14:30 这样，天数按日子算，不看差了几个小时
const dayNumber = (time: string) => Date.parse(`${time.slice(0, 10)}T00:00:00Z`) / 86_400_000;

/** 哪一天：今天是 undefined；昨天、12-21、2025-12-21 */
function otherDay(time: string, now: string): string | undefined {
  const days = dayNumber(now) - dayNumber(time);
  if (days === 0) return undefined;
  if (days === 1) return "昨天";
  return time.slice(0, 4) === now.slice(0, 4) ? time.slice(5, 10) : time.slice(0, 10);
}

/** 列表右边的一小段：今天的只写几点，别的只写哪一天 */
export const recentTime = (time: string, now: string) => otherDay(time, now) ?? time.slice(11, 16);

/** 写全的：今天 14:26、昨天 09:12、12-21 11:40 */
export const fullTime = (time: string, now: string) =>
  `${otherDay(time, now) ?? "今天"} ${time.slice(11, 16)}`;
