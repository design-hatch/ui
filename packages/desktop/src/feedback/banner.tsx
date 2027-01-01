"use client";

import { useFocusKeep, useFocusReturn } from "@ui/base-web/focus-return";
import { X } from "lucide-react";
import { type FocusEvent, type ReactNode, useRef } from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { focusEdge, mergeClasses } from "../common/lib.ts";
import { StatusIcon, type StatusTone } from "./status-icon.tsx";

const TONES: Record<StatusTone, string> = {
  info: "bg-ui-info-muted",
  success: "bg-ui-success-muted",
  warning: "bg-ui-warning-muted",
  error: "bg-ui-error-muted",
};

/** 信息和成功看过就行，可以关；警告和错误处理完才消失，没有关闭 */
type Closing =
  | {
      tone?: "info" | "success";
      /** 传了才能关，点了由页面把横幅拿掉 */
      onClose?: () => void;
    }
  | { tone: "warning" | "error"; onClose?: undefined };

export type BannerProps = Closing & {
  /** 一句话说清现在怎么了 */
  title: ReactNode;
  /** 写影响什么、要多久 */
  message?: ReactNode;
  /** 能解决问题的操作，用 <Button variant="ghost" size="sm">，写动作，例如“重新连接” */
  actions?: ReactNode;
  /** 贴着窗口边时写 rounded-none */
  className?: string;
  classNames?: {
    title?: string;
    message?: string;
    /** 一排操作。横幅窄了会整排换到下一行 */
    actions?: string;
  };
};

/**
 * 横幅 Banner：放在工具栏和内容卡片之间，说明会持续一段时间的状态，例如离线、有新版本。
 * 只说一次结果的用轻提示
 */
export function Banner({
  tone = "info",
  title,
  message,
  actions,
  onClose,
  className,
  classNames,
}: BannerProps) {
  const box = useRef<HTMLDivElement>(null);
  const back = useFocusReturn(box);
  /** 上一次是用鼠标按的 */
  const byMouse = useRef(false);
  // 点完“重新连接”，按钮会跟着换掉：焦点留在横幅里。用键盘的停到下一个按钮上，
  // 用鼠标的停在外框上：停在“关闭”上看不出来，再按空格就误关了
  const keep = useFocusKeep(
    box,
    () =>
      (!byMouse.current &&
        box.current?.querySelector<HTMLElement>("button:not(:disabled), a[href]")) ||
      box.current,
  );
  return (
    <div
      ref={box}
      tabIndex={-1}
      onFocus={(event: FocusEvent) => {
        back.onFocus(event);
        keep.onFocus();
      }}
      onBlur={keep.onBlur}
      onPointerDown={() => {
        byMouse.current = true;
      }}
      onKeyDown={() => {
        byMouse.current = false;
      }}
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={mergeClasses(
        "flex items-center gap-2 rounded-ui-lg pl-4 forced-colors:border",
        message ? "min-h-16 py-3 pr-3" : "min-h-10 py-2 pr-2",
        TONES[tone],
        focusEdge,
        className,
      )}
    >
      <StatusIcon tone={tone} />
      {/* 放不下时操作换到下一行，关闭一直在右边 */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-x-2 gap-y-1">
        <div className="min-w-0 flex-[1_1_12rem]">
          <div
            className={mergeClasses(
              "text-ui-sm font-ui-medium wrap-anywhere text-ui-text-primary",
              classNames?.title,
            )}
          >
            {title}
          </div>
          {message && (
            <div
              className={mergeClasses(
                "text-ui-xs wrap-anywhere text-ui-text-secondary",
                classNames?.message,
              )}
            >
              {message}
            </div>
          )}
        </div>
        {actions && (
          <div
            className={mergeClasses(
              "flex flex-wrap items-center justify-end gap-x-2 gap-y-1",
              classNames?.actions,
            )}
          >
            {actions}
          </div>
        )}
      </div>
      {onClose && <IconButton icon={X} label="关闭" size="sm" tooltip={false} onClick={onClose} />}
    </div>
  );
}
