"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { X } from "lucide-react";
import { useFocusReturn } from "@ui/base-web/focus-return";
import { type ReactNode, useRef } from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { mergeClasses } from "../common/lib.ts";
import { StatusIcon, type StatusTone } from "./status-icon.tsx";
import { dismissMotion } from "../parts/transitions.ts";

const TONES: Record<StatusTone, string> = {
  info: "bg-ui-info-subtle",
  success: "bg-ui-success-subtle",
  warning: "bg-ui-warning-subtle",
  error: "bg-ui-error-subtle",
};

export type BannerClassNames = {
  /** 放文字和操作的那一块：间隔、方向 */
  content?: string;
  title?: string;
  message?: string;
  actions?: string;
};

export type BannerProps = {
  tone?: StatusTone;
  /** 说发生了什么 */
  title: ReactNode;
  /** 写怎么办。能放列表 */
  message?: ReactNode;
  /**
   * 去哪里处理，放 <Link variant="arrow">，手机上在文字下面，平板起在右边。
   * 跳到出错的输入框写它的 id，例如 #phone，焦点会跟着过去
   */
  actions?: ReactNode;
  /** 点了关闭。传了才有关闭按钮，由外面把 visible 改成 false，要不要下次还显示也在这里记。处理完才能消失的不传 */
  onClose?: () => void;
  /** 改成 false 时收起来，焦点回到进来之前的地方 */
  visible?: boolean;
  /** 和下面内容的间隔写在这里，例如 mb-6，关掉时一起收起 */
  className?: string;
  classNames?: BannerClassNames;
};

/** 横幅 Banner：放在页面顶部或表单上方，说明一件需要知道的事，处理完才消失。同一处最多一条 */
export function Banner({
  tone = "info",
  title,
  message,
  actions,
  onClose,
  visible = true,
  className,
  classNames,
}: BannerProps) {
  const box = useRef<HTMLDivElement>(null);
  const focus = useFocusReturn(box, visible, { keyboardOnly: true });
  const urgent = tone === "error" || tone === "warning";
  return (
    <Collapsible.Root
      ref={box}
      {...focus}
      open={visible}
      // 关掉以后去掉，读屏不会再念到一个空的提示
      role={visible ? (urgent ? "alert" : "status") : undefined}
    >
      <Collapsible.Panel className={dismissMotion}>
        <div
          className={mergeClasses(
            "flex gap-3 rounded-ui-2xl py-4 pr-3 pl-4 ui-tablet:pr-4 ui-tablet:pl-5 forced-colors:border",
            TONES[tone],
            className,
          )}
        >
          <StatusIcon
            tone={tone}
            className={message ? "mt-0.5" : "max-ui-tablet:mt-0.5 ui-tablet:self-center"}
          />
          <div
            className={mergeClasses(
              "flex min-w-0 flex-1 flex-col items-start gap-3 ui-tablet:flex-row ui-tablet:items-center",
              classNames?.content,
            )}
          >
            <div className="flex w-full min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
              <div
                className={mergeClasses(
                  "text-ui-lg font-ui-semibold text-ui-text-primary",
                  classNames?.title,
                )}
              >
                {title}
              </div>
              {message && (
                <div
                  className={mergeClasses("text-ui-md text-ui-text-secondary", classNames?.message)}
                >
                  {message}
                </div>
              )}
            </div>
            {actions && (
              <div className={mergeClasses("flex shrink-0 flex-wrap gap-4", classNames?.actions)}>
                {actions}
              </div>
            )}
          </div>
          {onClose && (
            <IconButton
              icon={<X />}
              label="关闭提示"
              tooltip={false}
              size="sm"
              onClick={onClose}
              className="ui-tablet:self-center"
            />
          )}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
