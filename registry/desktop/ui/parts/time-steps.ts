const pad = (value: number) => String(value).padStart(2, "0");

// 时、分两列能选哪些。时间都写成 14:30。不依赖界面，测试直接加载这个文件

export const HOURS = Array.from({ length: 24 }, (_, hour) => pad(hour));
export const hourOf = (time: string) => time.slice(0, 2);
export const minuteOf = (time: string) => time.slice(3, 5);
const inMinutes = (time: string) => Number(hourOf(time)) * 60 + Number(minuteOf(time));

/** 能选的分钟。现在的值不在这些里面时补进去，例如自己写的 14:32，免得看不出是几分 */
export function minutesOf(step: number, current: string | undefined): string[] {
  const every = Number.isFinite(step) && step >= 1 ? Math.floor(step) : 1;
  const minutes = Array.from({ length: Math.ceil(60 / every) }, (_, index) => pad(index * every));
  return current && !minutes.includes(current) ? [...minutes, current].sort() : minutes;
}

/** 在能选的时间里，找离想要的最近的。一个都不能选时是 null */
export function closestTime(
  wanted: string,
  step: number,
  isDisabled: (time: string) => boolean,
  hours: readonly string[] = HOURS,
): string | null {
  const far = (time: string) => Math.abs(inMinutes(time) - inMinutes(wanted));
  return hours
    .flatMap((hour) => minutesOf(step, minuteOf(wanted)).map((minute) => `${hour}:${minute}`))
    .filter((time) => !isDisabled(time))
    .reduce<string | null>((best, time) => (best && far(best) <= far(time) ? best : time), null);
}

/** 时间往前取到分钟的间隔上，例如 14:33 是 14:30 */
export function floorTime(step: number, now: string): string {
  const minute = minutesOf(step, undefined).findLast((item) => item <= minuteOf(now)) ?? "00";
  return `${hourOf(now)}:${minute}`;
}
