import { type ReactNode, useId } from "react";
import { cx } from "../common/lib.ts";

export type CardProps = {
  /** 右侧有锚点 Anchor 时写，跳过来用。焦点会放在整张卡上 */
  id?: string;
  /** 不传就只有内容，没有标题行 */
  title?: string;
  /** 标题后面的小字 */
  description?: ReactNode;
  /** 标题行右边：<Button variant="ghost" size="sm">查看全部</Button>，或者 sm 的图标按钮 */
  actions?: ReactNode;
  /** 底部靠右的按钮，例如设置页里单独保存这一块 */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** 卡片 Card：给页面分区。白底描一圈细线，不加影子；卡片里不再套卡片 */
export function Card({ id, title, description, actions, footer, children, className }: CardProps) {
  const titleId = useId();
  return (
    <section
      id={id}
      aria-labelledby={title === undefined ? undefined : titleId}
      className={cx(
        "flex min-w-0 flex-col rounded-ui-md bg-ui-bg-surface ground-ui-surface inset-ring inset-ring-ui-border-default outline-none forced-colors:border",
        className,
      )}
    >
      {title !== undefined && (
        <div className="flex min-h-14 shrink-0 items-center gap-2 pr-4 pl-5">
          <h2
            id={titleId}
            className="min-w-0 truncate text-ui-lg font-semibold text-ui-text-primary outline-none"
          >
            {title}
          </h2>
          {description && (
            <span className="min-w-0 truncate text-ui-sm text-ui-text-secondary">
              {description}
            </span>
          )}
          {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div
        className={cx(
          "flex min-w-0 flex-1 flex-col gap-4 px-5 pb-5",
          title === undefined && "pt-5",
        )}
      >
        {children}
      </div>
      {footer && (
        <div className="mx-px flex min-h-14 shrink-0 items-center justify-end gap-2 border-t border-ui-border-subtle px-5">
          {footer}
        </div>
      )}
    </section>
  );
}
