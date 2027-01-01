"use client";

import { useFocusReturn } from "@ui/base-web/focus-return";
import { type ComponentProps, type ReactNode, useImperativeHandle, useRef } from "react";
import {
  cx,
  focusInner,
  type IconComponent,
  layer,
  layerHover,
  lockedText,
  mergeClasses,
} from "../common/lib.ts";
import { ProgressTrack, type ProgressValue } from "../parts/progress-track.tsx";

export type StatusBarProps = {
  /** 左边的几项：数量、位置 */
  children?: ReactNode;
  /** 右边的几项：同步、缩放、进度。放不下时先截左边的 */
  trailing?: ReactNode;
  className?: string;
};

/**
 * 状态栏 StatusBar：放在内容卡片最下面，上面一条细线，只写随时想知道的信息。
 * 左右下的圆角由卡片裁
 */
export const StatusBar = ({ children, trailing, className }: StatusBarProps) => (
  <div
    // 轻提示看它让开
    data-status-bar=""
    className={mergeClasses(
      "flex min-h-9 shrink-0 items-center border-t border-ui-border-subtle px-3",
      className,
    )}
  >
    {/* 放不下时先截最后一项，“128 项”这样最短、最常看的留到最后 */}
    <div className="flex min-w-0 flex-1 items-center gap-1 *:last:shrink-999">{children}</div>
    {trailing && <div className="flex max-w-full shrink-0 items-center gap-1">{trailing}</div>}
  </div>
);

export type StatusBarItemProps = ComponentProps<"button"> & {
  icon?: IconComponent;
  tone?: "default" | "error";
  /**
   * 内容变了让读屏念出来，例如同步状态。这一项要一直在，只换里面的字；数量这类常变的不用传
   */
  live?: boolean;
  /**
   * 传了才是按钮，悬停有底色，例如“同步失败，点按重试”。也可以直接当 DropdownMenu 的 trigger。
   * 只有文字的要补充说明时写 title，不包 Tooltip：它会传 onClick 进来，看着就像能点
   */
  onClick?: ComponentProps<"button">["onClick"];
};

/** 状态栏里的一项 */
export function StatusBarItem({
  icon: Icon,
  tone = "default",
  live = false,
  className,
  children,
  ...rest
}: StatusBarItemProps) {
  const look = mergeClasses(
    "flex min-h-6 min-w-0 items-center gap-1 rounded-ui-sm px-2 text-ui-xs",
    tone === "error" ? "text-ui-error-text" : "text-ui-text-secondary",
    className,
  );
  const content = (
    <>
      {Icon && <Icon size={12} className="shrink-0" />}
      <span className="truncate">{children}</span>
    </>
  );
  const item = rest.onClick ? (
    <ItemButton {...rest} className={look}>
      {content}
    </ItemButton>
  ) : (
    <div {...(rest as ComponentProps<"div">)} className={look}>
      {content}
    </div>
  );
  // 外面这一层一直在，里面从文字换成按钮时读屏才念得到
  return live ? (
    <div role="status" className="flex min-w-0">
      {item}
    </div>
  ) : (
    item
  );
}

/** 重试成功以后按钮会换回文字，单独写一个组件，它没了的时候焦点才有地方去 */
function ItemButton({ className, onFocus, ref, ...rest }: ComponentProps<"button">) {
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);
  const leave = useFocusReturn(button);
  return (
    <button
      type="button"
      {...rest}
      ref={button}
      onFocus={(event) => {
        onFocus?.(event);
        leave.onFocus(event);
      }}
      className={cx(
        className,
        "cursor-default select-none disabled:pointer-events-none disabled:text-ui-text-disabled",
        layer,
        layerHover,
        focusInner,
        lockedText,
      )}
    />
  );
}

export type StatusBarProgressProps = ProgressValue & {
  /** 例如 w-40，默认宽 120 */
  className?: string;
};

/** 状态栏右边那条进度，value 是 0 到 100，算不出来时传 null */
export const StatusBarProgress = ({ className, ...progress }: StatusBarProgressProps) => (
  <div className={mergeClasses("w-30", className)}>
    <ProgressTrack {...progress} />
  </div>
);
