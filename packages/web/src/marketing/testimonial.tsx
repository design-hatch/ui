import { Quote } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "../display/avatar.tsx";
import { cx } from "../common/lib.ts";

type Common = {
  /** 照原话写，说具体的变化 */
  quote: ReactNode;
  name: string;
  /** 职位，写清楚是谁在说 */
  role: string;
  /** 头像的地址 */
  avatar?: string;
};

export type TestimonialProps = Common &
  (
    | {
        /** plain 没有底，几条一组放进一张白色面板 */
        variant?: "card" | "plain";
      }
    | {
        /** 一页最多一条 */
        variant: "featured";
        /** 写好的图片，例如 <img src="…" alt="" />，会裁成方形铺满 */
        image: ReactNode;
      }
  );

/** 客户评价 Testimonial：先取得本人同意，写真实的姓名和职位 */
export function Testimonial(props: TestimonialProps) {
  const { quote, name, role, avatar } = props;
  if (props.variant === "featured")
    return (
      <figure className="flex flex-col gap-6 rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-3 shadow-ui-sm ui-tablet:flex-row ui-tablet:items-center ui-tablet:gap-8 ui-desktop:gap-12 forced-colors:border">
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-ui-2xl bg-ui-bg-sunken *:size-full *:object-cover ui-tablet:w-60 ui-desktop:w-90">
          {props.image}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-6 px-3 pb-4 ui-tablet:py-6 ui-tablet:pr-10 ui-tablet:pl-0">
          <Quote size={32} aria-hidden className="shrink-0 text-ui-brand-text" />
          <blockquote className="text-ui-2xl leading-ui-snug font-ui-bold text-ui-text-primary ui-tablet:text-ui-3xl ui-desktop:text-ui-4xl">
            {quote}
          </blockquote>
          <Person name={name} role={role} avatar={avatar} large />
        </div>
      </figure>
    );
  return (
    <figure
      className={cx(
        "flex flex-col gap-6",
        props.variant !== "plain" &&
          "rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-8 shadow-ui-sm forced-colors:border",
      )}
    >
      {/* 同一排的几条一样高，姓名都落在底部 */}
      <blockquote className="flex-1 text-ui-lg leading-ui-relaxed text-ui-text-primary">
        {quote}
      </blockquote>
      <Person name={name} role={role} avatar={avatar} />
    </figure>
  );
}

const Person = ({
  name,
  role,
  avatar,
  large = false,
}: Pick<Common, "name" | "role" | "avatar"> & { large?: boolean }) => (
  <figcaption className="flex items-center gap-3">
    <Avatar name={name} src={avatar} size={large ? "lg" : "md"} />
    <span className="flex min-w-0 flex-col">
      <span
        className={cx("font-ui-semibold text-ui-text-primary", large ? "text-ui-lg" : "text-ui-md")}
      >
        {name}
      </span>
      <span className="text-ui-md text-ui-text-secondary">{role}</span>
    </span>
  </figcaption>
);
