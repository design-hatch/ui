import { SectionHeading } from "@/components/ui/section-heading";
import { StepCards, type StepCardsProps } from "@/components/ui/step-cards";
import { Panel, Section } from "../section";

/** 流程步骤：从注册到用起来要做什么，不超过四步 */
export const Steps = ({
  title,
  description,
  steps,
}: { title: string; description: string } & StepCardsProps) => (
  <Section>
    <SectionHeading title={title} description={description} />
    <Panel className="px-5 pt-6 ui-tablet:p-10 ui-desktop:p-12">
      <StepCards steps={steps} />
    </Panel>
  </Section>
);
