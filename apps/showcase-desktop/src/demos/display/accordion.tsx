import { Accordion, AccordionItem } from "@ui/desktop/accordion";
import { Row } from "../../row";

const ACCORDION_GROUPS = [
  { value: "general", title: "常规", count: 3 },
  { value: "look", title: "外观", count: 5 },
  { value: "advanced", title: "高级", count: 8 },
];
const ACCORDION_TEXT = "展开后显示的内容，可以放文字、表单或列表。";

const AccordionCard = ({ single, disabled }: { single?: boolean; disabled?: string }) => (
  <Accordion
    single={single}
    defaultValue={["general"]}
    className="w-80 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-2 shadow-ui-sm"
  >
    {ACCORDION_GROUPS.map(({ value, title, count }) => (
      <AccordionItem
        key={value}
        value={value}
        title={title}
        trailing={
          <>
            {count}
            <span className="sr-only"> 项</span>
          </>
        }
        disabled={value === disabled}
      >
        {ACCORDION_TEXT}
      </AccordionItem>
    ))}
  </Accordion>
);

export function AccordionDemo() {
  return (
    <>
      <Row label="同时展开几组">
        <AccordionCard />
      </Row>
      <Row label="只展开一组">
        <AccordionCard single />
      </Row>
      <Row label="有一组禁用">
        <AccordionCard disabled="look" />
      </Row>
      <Row label="整块禁用">
        <fieldset disabled className="flex">
          <AccordionCard />
        </fieldset>
      </Row>
    </>
  );
}
