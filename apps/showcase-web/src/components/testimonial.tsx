import { Quote } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@ui/web/avatar";
import { Card } from "@ui/web/card";
import { cx } from "@ui/web/lib";
import { ListRow } from "@ui/web/list-row";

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
      <Card
        header={props.image}
        className="ui-tablet:flex-row ui-tablet:items-center"
        classNames={{
          header:
            "m-3 mb-0 aspect-square bg-ui-bg-sunken *:size-full *:object-cover ui-tablet:mr-0 ui-tablet:mb-3 ui-tablet:w-60 ui-desktop:w-90",
          content: "px-6 pt-6 pb-7 ui-tablet:py-9 ui-tablet:pr-13 ui-tablet:pl-8 ui-desktop:pl-12",
        }}
      >
        <figure className="flex flex-col gap-6">
          <Quote size={32} aria-hidden className="shrink-0 text-ui-brand-text" />
          <blockquote className="text-ui-2xl leading-ui-snug font-ui-bold text-ui-text-primary ui-tablet:text-ui-3xl ui-desktop:text-ui-4xl">
            {quote}
          </blockquote>
          <Person name={name} role={role} avatar={avatar} large />
        </figure>
      </Card>
    );
  const figure = (
    <figure className="flex flex-1 flex-col gap-6">
      {/* 同一排的几条一样高，姓名都落在底部 */}
      <blockquote className="flex-1 text-ui-lg leading-ui-relaxed text-ui-text-primary">
        {quote}
      </blockquote>
      <Person name={name} role={role} avatar={avatar} />
    </figure>
  );
  return props.variant === "plain" ? figure : <Card classNames={{ content: "p-8" }}>{figure}</Card>;
}

const Person = ({
  name,
  role,
  avatar,
  large = false,
}: Pick<Common, "name" | "role" | "avatar"> & { large?: boolean }) => (
  <ListRow
    as="figcaption"
    leading={<Avatar name={name} image={avatar} size={large ? "lg" : "md"} />}
  >
    <span
      className={cx("font-ui-semibold text-ui-text-primary", large ? "text-ui-lg" : "text-ui-md")}
    >
      {name}
    </span>
    <span className="text-ui-md text-ui-text-secondary">{role}</span>
  </ListRow>
);
