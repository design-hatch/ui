import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Link } from "@/components/ui/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "../section";

export type QuestionsProps = {
  title: string;
  items: readonly { question: string; answer: string }[];
  /** 没找到答案时去哪里。页面上已经有联系方式的不写 */
  contact?: { label: string; href: string };
  joined?: boolean;
};

/** 常见问题：先展开第一条，让人知道能点开 */
export function Questions({ title, items, contact, joined }: QuestionsProps) {
  if (items.length === 0) return null;
  return (
    <Section joined={joined} gap="gap-6 ui-tablet:gap-10">
      <SectionHeading title={title} />
      <Accordion
        defaultValue={items.slice(0, 1).map(({ question }) => question)}
        className="ui-desktop:max-w-200"
      >
        {items.map(({ question, answer }) => (
          <AccordionItem key={question} value={question} title={question}>
            {answer}
          </AccordionItem>
        ))}
      </Accordion>
      {contact && (
        <p className="flex items-center gap-2 text-ui-lg text-ui-text-secondary">
          没找到答案？
          <Link variant="arrow" href={contact.href}>
            {contact.label}
          </Link>
        </p>
      )}
    </Section>
  );
}
