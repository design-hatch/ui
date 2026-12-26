// 按现在的时间写问候语和日期，不依赖界面，测试直接加载。时间都写成 2026-12-23 14:30

const dayNumber = (time: string) => Date.parse(`${time.slice(0, 10)}T00:00:00Z`) / 86_400_000;

export function greeting(now: string): string {
  const hour = Number(now.slice(11, 13));
  if (hour < 5) return "夜深了";
  if (hour < 11) return "早上好";
  if (hour < 13) return "中午好";
  return hour < 18 ? "下午好" : "晚上好";
}

const NEAR: Readonly<Record<number, string>> = { [-1]: "昨天", 0: "今天", 1: "明天" };

/** 离得近的写“今天 18:00”“明天 12:00”，同一年的写 12-26 18:00，别的年份带上年 */
export function dayText(time: string, now: string): string {
  const near = NEAR[dayNumber(time) - dayNumber(now)];
  if (near) return `${near} ${time.slice(11)}`;
  return time.slice(0, 4) === now.slice(0, 4) ? time.slice(5) : time;
}
