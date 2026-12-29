/** 倒计时。走着的时候记哪一刻结束，不是每秒减一：窗口在后面、电脑睡着时也不会走慢 */
export type Countdown = { endsAt: number } | { left: number };

export const isRunning = (time: Countdown): time is { endsAt: number } => "endsAt" in time;

/** 还剩多少毫秒，不会小于 0 */
export const leftAt = (time: Countdown, now: number): number =>
  isRunning(time) ? Math.max(0, time.endsAt - now) : time.left;

export const start = (time: Countdown, now: number): Countdown => ({
  endsAt: now + leftAt(time, now),
});
export const pause = (time: Countdown, now: number): Countdown => ({ left: leftAt(time, now) });

/** 写成“24:18”。不满一秒的算一秒，走完才是 00:00；一小时以上写“1:05:00” */
export function clockText(milliseconds: number): string {
  const seconds = Math.ceil(milliseconds / 1000);
  const two = (value: number) => String(value).padStart(2, "0");
  const rest = `${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
  const hours = Math.floor(seconds / 3600);
  return hours ? `${hours}:${rest}` : rest;
}
