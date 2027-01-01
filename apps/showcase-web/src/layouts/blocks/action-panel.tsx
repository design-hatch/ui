import type { ReactNode } from "react";
import { Card } from "@ui/web/card";
import { Section } from "../section";

/** 左边一句话、右边一个动作的白色面板，例如招聘、订阅、找客服。手机上动作排到下面 */
export function ActionPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  /** 按钮或订阅框。手机上占满一行 */
  children: ReactNode;
}) {
  return (
    <Section joined>
      <Card
        className="w-full"
        classNames={{
          content:
            "gap-6 py-8 ui-tablet:flex-row ui-tablet:items-center ui-tablet:justify-between ui-tablet:p-10 ui-desktop:px-12",
        }}
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-ui-2xl font-ui-bold ui-tablet:text-ui-3xl">{title}</h2>
          <p className="text-ui-lg text-ui-text-secondary">{description}</p>
        </div>
        {children}
      </Card>
    </Section>
  );
}
