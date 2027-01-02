"use client";

import { Clock3 } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { watchEnd } from "../parts/countdown-end.ts";
import { mergeClasses } from "../common/lib.ts";

type Moment = Date | string | number;

export type CountdownProps = {
  /**
   * 什么时候截止。写成文字时要带时区，例如 "2027-01-01T00:00:00+08:00"：
   * 不带的话，服务器和访客会各按自己的时区算
   */
  to: Moment;
  /**
   * 服务器现在的时间，剩余时间以它为准，访客的钟不准也不影响。在服务端取好传下来，页面打开就有数字。
   * 页面有缓存时它是旧的，不要在页面里写，打开后从接口取到再传，传了会马上校准。
   * 不传时按访客的钟算，数字要等脚本接上才出来，之前显示“--”
   */
  now?: Moment;
  /** 到点后换成的说明，例如“活动已于 12月31日结束” */
  ended: ReactNode;
  /**
   * 页面开着时倒数到 0，执行一次，例如把报名按钮换掉。倒数途中把 to 换成已经过去的时间也算到点。
   * 打开时已经结束的不执行
   */
  onEnd?: () => void;
  /** 读屏念的开头，例如“离报名截止还有” */
  label?: string;
  /** 每一格下面的单位，从天到秒。读屏念的是另外一句 */
  units?: readonly [day: ReactNode, hour: ReactNode, minute: ReactNode, second: ReactNode];
  /** 例如 mx-auto。宽度默认 292 */
  className?: string;
  classNames?: {
    /** 放数字的方块：大小、底色、字号 */
    box?: string;
    /** 方块下面的单位 */
    label?: string;
  };
};

const UNITS = ["天", "时", "分", "秒"] as const;

/** 倒计时 Countdown：只用在真的会截止的活动上。到点后换成结束说明，不重新开始 */
export function Countdown({
  to,
  now,
  ended,
  onEnd,
  label = "还剩",
  units = UNITS,
  className,
  classNames,
}: CountdownProps) {
  const end = new Date(to).getTime();
  const left = useSecondsLeft(end, now === undefined ? Number.NaN : new Date(now).getTime(), onEnd);
  // 时间写错了，不显示数字，也不说成已经结束
  if (Number.isNaN(end)) return null;
  const over = left === 0;
  const parts = split(left);
  return (
    <div className={mergeClasses("relative max-w-full", !over && "w-73", className)}>
      {!over && (
        // 数字每秒都变，读屏念下面的一份
        <div aria-hidden className="flex gap-3">
          {parts.map((value, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1">
              <span
                className={mergeClasses(
                  "flex min-h-16 w-full items-center justify-center rounded-ui-xl bg-(--ui-tile-bg) px-1 font-ui-number text-ui-4xl leading-ui-tight font-ui-bold text-(--ui-tile-text) tabular-nums shadow-(--ui-tile-shadow) forced-colors:border",
                  classNames?.box,
                )}
              >
                {value === undefined ? "--" : String(value).padStart(2, "0")}
              </span>
              <span
                className={mergeClasses(
                  "text-ui-sm text-(--ui-ground-text-secondary)",
                  classNames?.label,
                )}
              >
                {units[index]}
              </span>
            </div>
          ))}
        </div>
      )}
      {/* 一直在页面里，换了字读屏才会念：每分钟一次，到点后念结束说明 */}
      <div
        role="status"
        className={
          over
            ? "flex items-start gap-3 text-ui-lg font-ui-medium text-(--ui-ground-text-secondary)"
            : "sr-only"
        }
      >
        {over ? (
          <>
            {/* 和第一行文字对齐：行高 24，图标 20 */}
            <Clock3 size={20} className="mt-0.5 shrink-0" />
            <div className="min-w-0 wrap-anywhere">{ended}</div>
          </>
        ) : (
          left !== undefined && `${label} ${spoken(left)}`
        )}
      </div>
    </div>
  );
}

/** 天、时、分、秒 */
const split = (left: number | undefined) =>
  [
    left && Math.floor(left / 86_400),
    left && Math.floor(left / 3600) % 24,
    left && Math.floor(left / 60) % 60,
    left && left % 60,
  ] as const;

/** 只念到分钟，一分钟才变一次 */
function spoken(left: number) {
  const [days, hours, minutes] = split(left);
  return (
    [days && `${days} 天`, hours && `${hours} 小时`, minutes && `${minutes} 分钟`]
      .filter(Boolean)
      .join(" ") || "不到 1 分钟"
  );
}

/** 不满一秒的算一秒，变成 0 时正好到点 */
const secondsIn = (ms: number) => Math.max(0, Math.ceil(ms / 1000));

/** 每个服务器时间是什么时候收到的，按访客的钟记。组件重新出现、改了截止时间时，它已经是旧的，要加上过去了多久 */
const received = new Map<number, number>();

/** 还剩几秒。不知道现在几点时是 undefined：没传 now，脚本又还没接上 */
function useSecondsLeft(end: number, now: number, onEnd: (() => void) | undefined) {
  // 第一次只用传进来的时间算，服务端和浏览器的结果一样，HTML 才对得上
  const [left, setLeft] = useState(() =>
    Number.isNaN(end - now) ? undefined : secondsIn(end - now),
  );
  const latest = useRef(onEnd);
  // 要赶在下面看钟之前换好：同一次更新里可能既换了 onEnd，又校准到点
  useLayoutEffect(() => {
    latest.current = onEnd;
  });
  const [reached] = useState(watchEnd);
  useLayoutEffect(() => {
    if (Number.isNaN(end)) return;
    if (!Number.isNaN(now) && !received.has(now)) received.set(now, Date.now());
    /** 服务器的钟比访客的快多少 */
    const ahead = now - (received.get(now) ?? Number.NaN) || 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // 每次都重新看钟，不靠数次数：后台标签页的定时器会变慢，电脑睡眠时会停
    const tick = () => {
      clearTimeout(timer);
      const ms = end - Date.now() - ahead;
      const next = secondsIn(ms);
      setLeft(next);
      if (next > 0) timer = setTimeout(tick, ms - (next - 1) * 1000);
      else document.removeEventListener("visibilitychange", tick);
      if (reached(end, next)) latest.current?.();
    };
    document.addEventListener("visibilitychange", tick);
    tick();
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [end, now, reached]);
  return left;
}
