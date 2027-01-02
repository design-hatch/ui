import type { ReactNode } from "react";
import { SectionHeader } from "@ui/web/section-header";
import { StepCard, StepCards } from "@ui/web/step-cards";
import { Panel, Section } from "../section";

export type StepItem = { title: string; description: ReactNode };

/** 几步排在一起，每一步一个标题和一句说明 */
export const StepItems = ({ steps }: { steps: readonly StepItem[] }) => (
  <StepCards>
    {steps.map(({ title, description }) => (
      <StepCard key={title}>
        <h3 className="text-ui-xl leading-ui-snug font-ui-bold text-ui-text-primary ui-tablet:text-ui-2xl">
          {title}
        </h3>
        <p>{description}</p>
      </StepCard>
    ))}
  </StepCards>
);

/** 流程步骤：从注册到用起来要做什么，不超过四步 */
export const Steps = ({
  title,
  description,
  steps,
}: {
  title: string;
  description: string;
  steps: readonly StepItem[];
}) => (
  <Section>
    <SectionHeader title={title} description={description} />
    <Panel className="px-5 pt-6 pb-0 ui-tablet:p-10 ui-desktop:p-12">
      <StepItems steps={steps} />
    </Panel>
  </Section>
);
