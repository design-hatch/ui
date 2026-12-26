"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { Link } from "@/components/ui/link";
import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";
import { dismissMotion } from "@/components/ui/transitions";

const TONES: Record<StatusTone, string> = {
  info: "bg-ui-info-subtle",
  success: "bg-ui-success-subtle",
  warning: "bg-ui-warning-subtle",
  error: "bg-ui-error-subtle",
};

export type BannerProps = {
  tone?: StatusTone;
  /** 说发生了什么 */
  title: ReactNode;
  /** 写怎么办 */
  description?: ReactNode;
  /** 去哪里处理。跳到出错的输入框写它的 id，例如 #phone，焦点会跟着过去 */
  link?: { label: string; href: string };
  /** 不让关，例如表单里还有没填好的 */
  permanent?: boolean;
  /** 关掉以后由项目记下来，下次不再显示 */
  onClose?: () => void;
  /** 只用来排布。和下面内容的间隔写在这里，例如 mb-6，关掉时一起收起 */
  className?: string;
};

/** 横幅 Banner：放在页面顶部或表单上方，说明一件需要知道的事，处理完才消失。同一处最多一条 */
export function Banner({
  tone = "info",
  title,
  description,
  link,
  permanent = false,
  onClose,
  className,
}: BannerProps) {
  const [open, setOpen] = useState(true);
  const urgent = tone === "error" || tone === "warning";
  return (
    <Collapsible.Root
      open={open}
      onOpenChange={setOpen}
      // 关掉以后去掉，读屏不会再念到一个空的提示
      role={open ? (urgent ? "alert" : "status") : undefined}
    >
      <Collapsible.Panel className={dismissMotion}>
        <div
          className={cx(
            "flex gap-3 rounded-ui-2xl py-4 pr-3 pl-4 ui-tablet:pr-4 ui-tablet:pl-5",
            TONES[tone],
            className,
          )}
        >
          <StatusIcon
            tone={tone}
            className={description ? "mt-0.5" : "max-ui-tablet:mt-0.5 ui-tablet:self-center"}
          />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-3 ui-tablet:flex-row ui-tablet:items-center">
            <div className="flex w-full min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
              <p className="text-ui-lg font-semibold text-ui-text-primary">{title}</p>
              {description && <p className="text-ui-md text-ui-text-secondary">{description}</p>}
            </div>
            {link && (
              <Link variant="arrow" href={link.href} className="shrink-0">
                {link.label}
              </Link>
            )}
          </div>
          {!permanent && (
            <IconButton
              icon={<X />}
              label="关闭提示"
              tooltip={false}
              size="sm"
              onClick={() => {
                setOpen(false);
                onClose?.();
              }}
              className="ui-tablet:self-center"
            />
          )}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
