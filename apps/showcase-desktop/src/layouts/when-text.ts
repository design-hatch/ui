// 通知、会话、邮件右边的时间怎么写。时间都是 2026-12-23 14:30 这样的写法。不依赖界面，测试直接加载这个文件

const minutes = (at: string) => Date.parse(`${at.replace(" ", "T")}Z`) / 60_000;
/** 这一天 0 点，按分钟算 */
const midnight = (at: string) => minutes(`${at.slice(0, 10)} 00:00`);

export const isToday = (at: string, now: string) => at.slice(0, 10) === now.slice(0, 10);
const isYesterday = (at: string, now: string) => midnight(now) - midnight(at) === 24 * 60;

/** 今天的写几点，昨天的写“昨天”，再早写哪天，往年的带年份 */
export function whenText(at: string, now: string): string {
  if (isToday(at, now)) return at.slice(11, 16);
  if (isYesterday(at, now)) return "昨天";
  return at.slice(0, 4) === now.slice(0, 4) ? at.slice(5, 10) : at.slice(0, 10);
}

/** 会话列表里的：一分钟里的写“刚刚” */
export const recentText = (at: string, now: string) =>
  minutes(now) - minutes(at) <= 1 && isToday(at, now) ? "刚刚" : whenText(at, now);

/** 正文、聊天里的完整写法：今天 14:28、昨天 09:12、12 月 20 日 10:05，往年的带年份 */
export function fullText(at: string, now: string): string {
  const [year = "", month, day] = at.slice(0, 10).split("-");
  const date = `${Number(month)} 月 ${Number(day)} 日`;
  const dayText = isToday(at, now)
    ? "今天"
    : isYesterday(at, now)
      ? "昨天"
      : now.startsWith(year)
        ? date
        : `${year} 年 ${date}`;
  return `${dayText} ${at.slice(11, 16)}`;
}

/** 隔了多少分钟 */
export const minutesBetween = (from: string, to: string) => minutes(to) - minutes(from);
