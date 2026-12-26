import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cx, pageWidth } from "@/components/ui/lib";

type Action = { label: string; href: string; icon?: ReactNode };

/** 首屏 · 居中：一句话说清楚是什么，一个主要按钮，下面放产品截图 */
export function HeroCentered({
  title,
  description,
  primary,
  secondary,
  note,
  children,
}: {
  /** 主标题，两行时用 <br> 断在意思完整的地方 */
  title: ReactNode;
  description: string;
  primary: Action;
  secondary?: Action;
  /** 按钮下面打消顾虑的一句话 */
  note?: string;
  children?: ReactNode;
}) {
  return (
    <section className="pt-8 pb-12 ui-tablet:py-16 ui-desktop:pb-20">
      <div
        className={cx(pageWidth, "flex flex-col items-center gap-8 text-center ui-tablet:gap-12")}
      >
        <div className="flex flex-col items-center gap-4 ui-tablet:gap-6">
          <h1 className="text-ui-5xl leading-ui-tight font-bold ui-tablet:text-ui-6xl ui-desktop:text-ui-7xl">
            {title}
          </h1>
          <p className="max-w-170 text-ui-lg text-pretty text-ui-text-secondary ui-tablet:text-ui-2xl">
            {description}
          </p>
        </div>
        <div className="flex w-full flex-col items-center gap-3">
          <div className="flex w-full flex-col gap-3 ui-tablet:w-auto ui-tablet:flex-row">
            <HeroButton action={primary} />
            {secondary && <HeroButton action={secondary} variant="elevated" />}
          </div>
          {note && <p className="text-ui-md text-ui-text-secondary">{note}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

const HeroButton = ({ action, variant }: { action: Action; variant?: ButtonProps["variant"] }) => (
  <Button href={action.href} icon={action.icon} size="xl" variant={variant}>
    {action.label}
  </Button>
);
