import {
  CalendarX,
  Inbox,
  Lock,
  MapPinOff,
  SearchX,
  ServerCrash,
  WifiOff,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { IconSlot } from "@/components/ui/parts/icon-slot";
import { cx } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";

const brand = "bg-ui-brand-subtle text-ui-brand-text";
const gray = "bg-ui-bg-sunken text-ui-text-secondary";

const TYPES = {
  /** 空状态 */
  empty: { box: brand, icon: <Inbox /> },
  /** 没有搜索结果 */
  search: { box: brand, icon: <SearchX /> },
  /** 页面不存在 */
  notfound: { box: brand, icon: <MapPinOff /> },
  /** 服务出错 */
  error: { box: "bg-ui-error-subtle text-ui-error-text", icon: <ServerCrash /> },
  /** 维护中 */
  maintenance: { box: "bg-ui-warning-subtle text-ui-warning-text", icon: <Wrench /> },
  /** 没有网络 */
  offline: { box: gray, icon: <WifiOff /> },
  /** 没有权限 */
  denied: { box: gray, icon: <Lock /> },
  /** 提交成功 */
  success: { box: "bg-ui-success-subtle", tone: "success" },
  /** 提交失败 */
  failed: { box: "bg-ui-error-subtle", tone: "error" },
  /** 活动已结束 */
  ended: { box: gray, icon: <CalendarX /> },
} as const;

/** 会跳转的写 href，其余写 onClick */
export type PageStateAction = { label: string } & (
  | { href: string; onClick?: undefined; loading?: undefined }
  | { onClick: () => void; href?: undefined; loading?: boolean }
);

export type PageStateProps = {
  type: keyof typeof TYPES;
  /** 说清楚是什么情况，不写“出错了”“糟糕”。错误编号不写在这里 */
  title: ReactNode;
  /** 写用户能做什么。有错误编号时另起一行，放在最后 */
  description?: ReactNode;
  /** 换成和内容有关的图标，例如 <Bookmark />。提交成功、提交失败固定用状态图标 */
  icon?: ReactNode;
  /** 项目自己的插画，代替图标，例如 <img src="…" alt="" />。手机上占 160×160，平板和桌面占 200×200 */
  illustration?: ReactNode;
  /** 最要紧的下一步 */
  primary?: PageStateAction;
  secondary?: PageStateAction;
  /** 第几级标题。整页只有它时是 1，页面上另有标题时按层级传，样子不变 */
  level?: 1 | 2 | 3;
  /** 只用来排布 */
  className?: string;
};

/**
 * 整页状态 PageState：整页没有正常内容时用，放在导航和页脚中间，上下居中由页面排。
 * 提交后在原来的页面上换成它时，把焦点移到 <main> 上，读屏才会接着念
 */
export function PageState({
  type,
  title,
  description,
  icon,
  illustration,
  primary,
  secondary,
  level = 1,
  className,
}: PageStateProps) {
  const look = TYPES[type];
  const Title = `h${level}` as const;
  return (
    <div className={cx("mx-auto flex w-full max-w-120 flex-col items-center gap-6", className)}>
      {illustration ? (
        <div className="relative size-40 shrink-0 *:size-full *:object-contain ui-tablet:size-50">
          {illustration}
        </div>
      ) : (
        <div
          className={cx(
            "flex size-20 shrink-0 items-center justify-center rounded-ui-full ui-tablet:size-24",
            look.box,
          )}
        >
          {"tone" in look ? (
            <StatusIcon tone={look.tone} size={56} />
          ) : (
            <IconSlot size={36} className="ui-tablet:*:size-11">
              {icon ?? look.icon}
            </IconSlot>
          )}
        </div>
      )}
      <div className="flex w-full flex-col gap-2 text-center wrap-anywhere">
        <Title className="text-ui-3xl leading-ui-snug font-bold text-balance text-ui-text-primary ui-tablet:text-ui-5xl ui-tablet:leading-ui-tight">
          {title}
        </Title>
        {description && (
          <div className="text-ui-lg leading-ui-relaxed text-pretty text-ui-text-secondary ui-tablet:text-ui-xl ui-tablet:leading-ui-relaxed">
            {description}
          </div>
        )}
      </div>
      {(primary || secondary) && (
        <div className="flex w-full flex-col gap-3 ui-tablet:flex-row ui-tablet:justify-center">
          {primary && <Action {...primary} variant="primary" />}
          {secondary && <Action {...secondary} variant="secondary" />}
        </div>
      )}
    </div>
  );
}

const Action = ({
  label,
  variant,
  ...target
}: PageStateAction & { variant: "primary" | "secondary" }) => (
  <Button {...target} variant={variant}>
    {label}
  </Button>
);
