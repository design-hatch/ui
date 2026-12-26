import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Section } from "../section";

export type CallToActionProps = {
  title: ReactNode;
  description: string;
  action: { label: string; href: string };
  joined?: boolean;
};

/** 行动引导：放在页面最后，和首屏是同一个行动、同一句按钮文案 */
export function CallToAction({ title, description, action, joined = true }: CallToActionProps) {
  return (
    <Section joined={joined}>
      <div className="flex w-full flex-col items-center gap-6 rounded-ui-3xl bg-ui-brand-solid px-5 py-10 text-center text-ui-brand-on-solid ui-tablet:gap-8 ui-tablet:px-16 ui-tablet:py-20">
        <div className="flex flex-col gap-3">
          <h2 className="text-ui-3xl leading-ui-snug font-bold wrap-anywhere ui-tablet:text-ui-5xl ui-tablet:leading-ui-tight">
            {title}
          </h2>
          <p className="text-ui-lg ui-tablet:text-ui-xl">{description}</p>
        </div>
        <Button href={action.href} variant="inverse" size="xl" className="w-full ui-tablet:w-auto">
          {action.label}
        </Button>
      </div>
    </Section>
  );
}
