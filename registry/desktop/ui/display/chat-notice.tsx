"use client";

import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import { useFocusReturn } from "@/components/ui/focus-return";
import { cx, focusOuter, layer, layerHover } from "@/components/ui/lib";

export type ChatNoticeProps = {
  /** 写好的文字。时间写成“今天 14:28”“昨天 14:28”“12 月 23 日 14:28”，不是今年的加上年份 */
  text: string;
  /** 只用来排布 */
  className?: string;
} & (
  | {
      /** time 是时间，和上一条隔了 5 分钟以上写一次；system 是系统消息，说谁做了什么 */
      type?: "time" | "system";
      onClick?: undefined;
    }
  | {
      /**
       * 往上翻看旧消息时来了新消息，例如“3 条新消息”。浮在输入栏上方 12，
       * 位置由外面写。自己滚到底时也要拿掉
       */
      type: "new";
      /** 滚到最新一条。提示拿掉以后，焦点回到来之前的地方，例如输入栏 */
      onClick: () => void;
    }
);

/** 会话提示 ChatNotice：居中显示，不算任何一方发的 */
export function ChatNotice({ text, type = "time", onClick, className }: ChatNoticeProps) {
  if (type === "new") return <NewMessages text={text} onClick={onClick} className={className} />;
  return (
    <div
      className={cx(
        "flex min-w-0 justify-center text-center text-ui-xs text-ui-text-secondary",
        className,
      )}
    >
      {type === "system" ? (
        <div className="min-w-0 rounded-ui-xl bg-ui-bg-sunken px-3 py-1 wrap-anywhere forced-colors:border">
          {text}
        </div>
      ) : (
        text
      )}
    </div>
  );
}

function NewMessages({
  text,
  onClick,
  className,
}: Pick<ChatNoticeProps, "text" | "onClick" | "className">) {
  const box = useRef<HTMLDivElement>(null);
  const focus = useFocusReturn(box);
  return (
    // 铺满一整行时，两边的空处点得到下面的消息
    <div
      ref={box}
      // macOS 的 WebKit 里点按钮不给它焦点，会往外找能停的：停在这里，才知道是从哪里来的
      tabIndex={-1}
      {...focus}
      className={cx("pointer-events-none flex min-w-0 justify-center outline-none", className)}
    >
      <button
        type="button"
        onClick={onClick}
        className={cx(
          "pointer-events-auto flex min-h-8 min-w-0 cursor-default items-center gap-1.5 rounded-ui-full bg-ui-bg-raised pr-4 pl-3 text-ui-sm font-medium text-ui-brand-text shadow-ui-md select-none forced-colors:border",
          layer,
          layerHover,
          focusOuter,
        )}
      >
        <ArrowDown size={16} className="shrink-0" />
        <span className="min-w-0 truncate">{text}</span>
      </button>
    </div>
  );
}
