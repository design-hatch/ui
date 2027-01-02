import { type ReactNode, useState } from "react";
import { cx } from "@ui/admin/lib";
import { PageHeader } from "@ui/admin/page-header";
import { BackButton } from "../components/back-button";
import { MetaLine } from "../components/meta-line";
import { BottomBar } from "./bottom-bar";
import { useScreen } from "./use-screen";

/**
 * 详情页的外框：滚动后页头停在顶部，收成 48 高，只留名称和操作。
 * 手机上页头跟着内容一起滚，返回在外框的顶部栏里，主要的操作固定在底部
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
  /** 一到两个按钮，主要的在最右。大小用 useControlSize()，手机上高一些 */
  actions?: ReactNode;
  onBack: () => void;
  children: ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  /** 焦点在名称下面那一行里，这时不收，不然看不见停在哪里 */
  const [inMeta, setInMeta] = useState(false);
  const phone = useScreen() === "phone";
  const small = scrolled && !inMeta && !phone;
  return (
    // 量得到这一块有多高，里面固定在一侧的栏用 cqh 占满
    <div className="flex min-h-0 flex-1 flex-col [container-type:size]">
      <div
        onScroll={({ currentTarget }) => setScrolled(currentTarget.scrollTop > 24)}
        className="relative min-h-0 flex-1 scroll-pt-16 overflow-y-auto px-6 pb-6 max-md:scroll-pt-3 max-md:px-4 max-md:pb-4"
      >
        {/* 占的高度一直是 56，收起时只是把里面裁短，下面的内容不会跳 */}
        <div className="pointer-events-none sticky top-2 z-20 -mx-6 mt-5 h-14 max-md:static max-md:mx-0 max-md:mt-2.75 max-md:h-auto">
          <div
            className={cx(
              "pointer-events-auto bg-ui-bg-surface md:absolute md:inset-x-0 md:-top-2 md:overflow-clip md:px-6 md:pt-2",
              small ? "h-ui-bar border-b border-ui-border-default" : "md:h-16",
            )}
          >
            <PageHeader
              leading={!phone && <BackButton onClick={onBack} />}
              title={title}
              badge={status}
              description={
                <MetaLine>
                  {phone ? (
                    meta
                  ) : (
                    <span
                      onFocus={() => setInMeta(true)}
                      onBlur={() => setInMeta(false)}
                      className="contents"
                    >
                      {meta}
                    </span>
                  )}
                </MetaLine>
              }
              classNames={{ title: "max-md:text-ui-2xl" }}
              actions={
                <>
                  {more}
                  {!phone && actions}
                </>
              }
            />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-4 max-md:mt-3 max-md:gap-3">{children}</div>
      </div>
      {phone && actions && <BottomBar>{actions}</BottomBar>}
    </div>
  );
}
