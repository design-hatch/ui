"use client";

import { type ReactNode, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cx, focusRing } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";

export type QrCodeProps = {
  /** 读屏念的名称，说明扫了能做什么，例如“下载应用的二维码” */
  label: string;
  /**
   * 写好的二维码图片，例如 <img src="…" alt="" />，由项目生成。黑白分明，图片自己不用再留白。
   * 还没有时先不传，显示加载中
   */
  image?: ReactNode;
  /** 不会过期的不用写 */
  state?: "ready" | "expired" | "loading";
  /** 下面的说明，跟着 state 一起换：能扫时写扫了做什么，过期时写为什么过期。加载中固定是“正在生成” */
  description?: ReactNode;
  /**
   * 点了“刷新”：去取新的，取到后换掉 image，把 state 写成 ready。
   * 返回 Promise 时，完成前自动显示加载中，不会再执行一次，不用自己把 state 写成 loading。
   * 没取到这类预料中的失败返回 false，会提示再试。抛出错误时也会提示，另外当成程序出错上报
   */
  onRefresh?: () => void | boolean | Promise<void | boolean>;
  /** 只用来排布。手机上不用二维码，写 max-ui-tablet:hidden，换成按钮 */
  className?: string;
};

/** 二维码 QrCode：电脑上看到、要用手机打开时用。一直是白底黑码，不跟深色主题变，不然扫不出来 */
export function QrCode({
  label,
  image,
  state = "ready",
  description,
  onRefresh,
  className,
}: QrCodeProps) {
  const box = useRef<HTMLDivElement>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const expired = state === "expired";

  /** 正在取的是第几次。不再是过期的、换成别的二维码，或者整个拿掉以后，之前没完成的作废 */
  const round = useRef(0);
  const busy = useRef(false);
  useLayoutEffect(() => {
    if (!expired) return;
    return () => {
      round.current += 1;
      busy.current = false;
      setRefreshing(false);
      setFailed(false);
    };
  }, [expired, label]);

  const refresh = async () => {
    if (busy.current) return;
    const mine = round.current;
    let done = false;
    // 没有 catch：抛出的错误照样往外报
    try {
      let result = onRefresh?.();
      if (result instanceof Promise) {
        busy.current = true;
        setRefreshing(true);
        setFailed(false);
        result = await result;
      }
      done = result !== false;
    } finally {
      if (mine === round.current) {
        busy.current = false;
        setRefreshing(false);
        setFailed(!done);
      }
    }
  };

  const loading = expired ? refreshing : state === "loading" || !image;
  const tip = failed ? "没有刷新成功" : "二维码已过期";
  return (
    <div className={cx("relative flex w-44 flex-col items-center gap-3", className)}>
      <div
        ref={box}
        role={expired || loading ? "group" : "img"}
        aria-label={label}
        aria-busy={loading || undefined}
        tabIndex={-1}
        className={cx(
          "size-44 shrink-0 rounded-ui-2xl bg-ui-control-knob text-ui-bg-media shadow-ui-sm forced-colors:border",
          // 二维码要白底黑图才扫得出来，高对比度下也不换颜色
          !expired && !loading && "forced-colors:forced-color-adjust-none",
          focusRing,
        )}
      >
        {/* 底一直是白的，里面的转圈和焦点描边也固定用浅色主题的颜色 */}
        <div className="flex size-full flex-col items-center justify-center gap-3 p-4 [--color-ui-border-focus:var(--ui-palette-brand-600)] [--color-ui-border-selected:var(--ui-palette-brand-600)]">
          {loading ? (
            <Spinner size={24} />
          ) : expired ? (
            <>
              {/* 下面的说明里有给读屏的一份，变了会自动念 */}
              <span aria-hidden className="text-center text-ui-md">
                {tip}
              </span>
              {onRefresh && <RefreshButton home={box} onClick={() => void refresh()} />}
            </>
          ) : (
            <div className="relative size-full *:size-full *:object-contain">{image}</div>
          )}
        </div>
      </div>
      {/* 一直在页面里，换了字读屏才会念 */}
      <div
        role="status"
        className="w-full text-center text-ui-md wrap-anywhere text-ui-text-secondary"
      >
        {loading ? (
          "正在生成"
        ) : (
          <>
            {expired && <span className="sr-only">{tip}。</span>}
            {description}
          </>
        )}
      </div>
    </div>
  );
}

type RefreshButtonProps = {
  home: RefObject<HTMLElement | null>;
  onClick: () => void;
};

/** 点了以后按钮就没了，焦点放到外面的框上，不掉回页面开头 */
function RefreshButton({ home, onClick }: RefreshButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const own = button.current;
    return () => {
      if (own && own === document.activeElement) home.current?.focus({ preventScroll: true });
    };
  }, [home]);
  return (
    <Button
      ref={button}
      size="md"
      onClick={onClick}
      className="relative pointer-coarse:before:absolute pointer-coarse:before:-inset-1"
    >
      刷新
      <span className="sr-only">二维码</span>
    </Button>
  );
}
