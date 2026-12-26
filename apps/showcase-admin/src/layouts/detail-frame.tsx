import { type ReactNode, useState } from "react";
import { cx } from "@/components/ui/lib";
import { PageHeader } from "@/components/ui/page-header";

/**
 * 详情页的外框：滚动后页头停在顶部，收成 48 高，只留名称和操作。
 * 手机上页头跟着滚走，主要的操作固定在底部
 */
export function DetailFrame({
  title,
  status,
  meta,
  more,
  actions,
  onBack,
  children,
}: {
  title: string;
  /** 名称后面的状态，用标签 */
  status?: ReactNode;
  /** 名称下面的一行，每段包一个 span */
  meta?: ReactNode;
  /** “更多”，手机上也留在页头里 */
  more?: ReactNode;
  /** 一到两个按钮，主要的在最右 */
  actions?: ReactNode;
  onBack: () => void;
  children: ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  /** 焦点在名称下面那一行里，这时不收，不然看不见停在哪里 */
  const [inMeta, setInMeta] = useState(false);
  const small = scrolled && !inMeta;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        onScroll={({ currentTarget }) => setScrolled(currentTarget.scrollTop > 24)}
        className="relative min-h-0 flex-1 overflow-y-auto px-6 pb-6 max-md:pt-5 md:scroll-pt-16"
      >
        {/* 占的高度一直是 56，收起时只是把里面裁短，下面的内容不会跳 */}
        <div className="pointer-events-none top-2 z-20 -mx-6 md:sticky md:mt-5 md:h-14">
          <div
            className={cx(
              "pointer-events-auto inset-x-0 -top-2 bg-ui-bg-surface px-6 md:absolute md:overflow-clip md:pt-2",
              small ? "md:h-12 md:border-b md:border-ui-border-default" : "md:h-16",
            )}
          >
            <PageHeader
              type="detail"
              onBack={onBack}
              title={title}
              status={status}
              meta={
                <span
                  onFocus={() => setInMeta(true)}
                  onBlur={() => setInMeta(false)}
                  className="contents"
                >
                  {meta}
                </span>
              }
              actions={
                <>
                  {more}
                  {actions && <div className="flex gap-2 max-md:hidden">{actions}</div>}
                </>
              }
            />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-4">{children}</div>
      </div>
      {actions && (
        <div className="flex shrink-0 gap-3 border-t border-ui-border-default px-4 py-3 *:flex-1 md:hidden">
          {actions}
        </div>
      )}
    </div>
  );
}
