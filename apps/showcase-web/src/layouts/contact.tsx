import type { ReactNode } from "react";
import { Card } from "@ui/web/card";
import { FeatureIcon } from "@ui/web/feature-icon";
import { cx, pageWidth } from "@ui/web/lib";
import { ListRow } from "@ui/web/list-row";
import { Questions, type QuestionsProps } from "./blocks/questions";
import { ContactForm, type ContactFormProps } from "./contact-form";
import type { SiteBarProps } from "./site-bar";
import { SitePage } from "./site-page";

export type ContactWay = {
  icon: ReactNode;
  title: string;
  /** 邮箱、电话写成链接，手机上点了就能用 */
  detail: ReactNode;
};

/** 官网 · 联系：表单只问必要的四项，旁边给出邮箱、电话和地址，不想填表的人也能联系到 */
export function Contact({
  header,
  description,
  ways,
  form,
  questions,
}: {
  header?: Partial<SiteBarProps>;
  /** 多久会回复写在这里 */
  description: string;
  ways: readonly ContactWay[];
  form: ContactFormProps;
  questions: QuestionsProps["items"];
}) {
  return (
    <SitePage header={header}>
      <section className="pt-8 pb-12 ui-tablet:py-16 ui-desktop:pb-20">
        <div
          className={cx(
            pageWidth,
            "flex flex-col gap-6 ui-tablet:gap-10 ui-desktop:flex-row ui-desktop:items-center ui-desktop:justify-between ui-desktop:gap-20",
          )}
        >
          <div className="flex flex-col gap-8 ui-desktop:w-125 ui-desktop:gap-10">
            <div className="flex flex-col gap-4">
              <h1 className="text-ui-4xl leading-ui-tight font-ui-bold ui-tablet:text-ui-5xl ui-desktop:text-ui-6xl">
                聊聊你的团队
              </h1>
              <p className="text-ui-lg text-pretty text-ui-text-secondary ui-tablet:text-ui-xl">
                {description}
              </p>
            </div>
            <ul className="flex flex-col gap-5">
              {ways.map(({ icon, title, detail }) => (
                <ListRow
                  key={title}
                  as="li"
                  leading={<FeatureIcon icon={icon} size="sm" />}
                  className="gap-4"
                >
                  <p className="text-ui-lg font-ui-semibold">{title}</p>
                  <div className="text-ui-md text-ui-text-secondary">{detail}</div>
                </ListRow>
              ))}
            </ul>
          </div>
          <Card className="w-full ui-desktop:w-150" classNames={{ content: "ui-tablet:p-10" }}>
            <h2 className="sr-only">写信给我们</h2>
            <ContactForm {...form} />
          </Card>
        </div>
      </section>
      <Questions joined title="常见问题" items={questions} />
    </SitePage>
  );
}
