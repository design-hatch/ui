import type { ReactNode } from "react";
import { cx, pageWidth } from "@/components/ui/lib";

/**
 * 页面标题：官网和内容页最上面居中的一段，下面可以接标签页、付费周期这类切换。
 * 两行时用 <br> 断在意思完整的地方，只在手机上断就加 className="ui-tablet:hidden"
 */
export function PageTitle({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div
      className={cx(
        pageWidth,
        "flex flex-col items-center gap-6 pt-8 pb-6 ui-tablet:gap-8 ui-tablet:pt-12 ui-tablet:pb-8 ui-desktop:pt-16 ui-desktop:pb-10",
      )}
    >
      <div className="flex flex-col items-center gap-3 text-center ui-tablet:gap-4">
        <h1 className="text-ui-4xl leading-ui-snug font-bold wrap-anywhere ui-tablet:text-ui-5xl ui-tablet:leading-ui-tight ui-desktop:text-ui-6xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-170 text-ui-lg text-pretty text-ui-text-secondary ui-tablet:text-ui-xl">
            {description}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}
