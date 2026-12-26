import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cx, pageWidth } from "@/components/ui/lib";

type Action = { label: string; href: string; icon?: ReactNode };

type HeroProps = {
  /** 主标题，不超过 14 个字。两行时用 <br> 断在意思完整的地方 */
  title: ReactNode;
  description: string;
  /** 主要按钮只有一个 */
  primary: Action;
  secondary?: Action;
  /** 按钮下面打消顾虑的一句话 */
  note?: string;
};

/** 首屏 · 居中：一句话说清楚是什么，一个主要按钮，下面放产品截图或合作标志 */
export function HeroCentered({
  roomy = false,
  children,
  ...texts
}: HeroProps & {
  /** 下面没有截图时上面多留一些 */
  roomy?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      className={
        roomy
          ? "py-12 ui-tablet:py-16 ui-desktop:pt-24 ui-desktop:pb-20"
          : "pt-8 pb-12 ui-tablet:py-16 ui-desktop:pb-20"
      }
    >
      <div
        className={cx(
          pageWidth,
          "flex flex-col items-center gap-8 text-center",
          roomy ? "ui-tablet:gap-10" : "ui-tablet:gap-12",
        )}
      >
        <HeroText {...texts} className="items-center" />
        <HeroActions {...texts} className="items-center" />
        {children}
      </div>
    </section>
  );
}

/** 首屏 · 左右图文：桌面左文右图，平板和手机先文后图，第一眼看到标题和按钮 */
export function HeroSplit({
  children,
  ...texts
}: HeroProps & {
  /** 写好的照片，铺满画面。压在上面的小卡片也放进来，用绝对定位，不挡住主体 */
  children: ReactNode;
}) {
  return (
    <section className="pt-8 pb-16 ui-tablet:py-16 ui-desktop:pb-24">
      <div
        className={cx(
          pageWidth,
          "flex flex-col gap-8 ui-tablet:gap-12 ui-desktop:flex-row ui-desktop:items-center ui-desktop:gap-20",
        )}
      >
        <div className="flex flex-col gap-8 ui-desktop:flex-1">
          <HeroText {...texts} />
          <HeroActions {...texts} />
        </div>
        <div className="relative h-80 ui-tablet:h-120 ui-desktop:w-145 [&>img]:size-full [&>img]:rounded-ui-3xl [&>img]:object-cover">
          {children}
        </div>
      </div>
    </section>
  );
}

/**
 * 首屏 · 全幅影像：照片铺满首屏，盖一层压暗，上面的字换了照片也看得清。
 * 顶部导航要传 tone="media"，它会盖在照片上
 */
export function HeroImage({
  image,
  ...texts
}: HeroProps & {
  /** 写好的照片，例如 <img src="…" alt="" />。手机上用 object-position 把主体留在中间 */
  image: ReactNode;
}) {
  return (
    <section className="relative isolate flex min-h-175 items-end pt-18 pb-10 text-ui-text-on-media ui-tablet:min-h-190 ui-tablet:pb-16 ui-desktop:pb-20">
      <div className="absolute inset-0 -z-1 after:absolute after:inset-0 after:bg-ui-bg-media-overlay *:size-full *:object-cover">
        {image}
      </div>
      <div className={cx(pageWidth, "flex flex-col gap-8")}>
        <HeroText {...texts} media className="max-w-180" />
        <HeroActions {...texts} media />
      </div>
    </section>
  );
}

const HeroText = ({
  title,
  description,
  media = false,
  className,
}: HeroProps & { media?: boolean; className?: string }) => (
  <div className={cx("flex flex-col gap-4 ui-tablet:gap-6", className)}>
    <h1 className="text-ui-5xl leading-ui-tight font-bold wrap-anywhere ui-tablet:text-ui-6xl ui-desktop:text-ui-7xl">
      {title}
    </h1>
    <p
      className={cx(
        "max-w-170 text-ui-lg text-pretty ui-tablet:text-ui-2xl",
        !media && "text-ui-text-secondary",
      )}
    >
      {description}
    </p>
  </div>
);

const HeroActions = ({
  primary,
  secondary,
  note,
  media = false,
  className,
}: HeroProps & { media?: boolean; className?: string }) => (
  <div className={cx("flex w-full flex-col gap-3", className)}>
    {/* 照片上的按钮不管页面是浅色还是深色，都取深色主题的颜色，两个才分得出主次 */}
    <div
      className={cx(
        "flex w-full flex-col gap-3 ui-tablet:w-auto ui-tablet:flex-row",
        media && "dark",
      )}
    >
      <HeroButton action={primary} variant={media ? "inverse" : "primary"} />
      {secondary && <HeroButton action={secondary} variant="elevated" />}
    </div>
    {note && <p className={cx("text-ui-md", !media && "text-ui-text-secondary")}>{note}</p>}
  </div>
);

const HeroButton = ({ action, variant }: { action: Action; variant: ButtonProps["variant"] }) => (
  <Button href={action.href} icon={action.icon} size="xl" variant={variant}>
    {action.label}
  </Button>
);
