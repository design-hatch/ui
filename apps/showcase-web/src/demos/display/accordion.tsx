import { Accordion, AccordionItem } from "@ui/web/accordion";
import { Card, CardTitle } from "@ui/web/card";
import { Tag } from "@ui/web/tag";
import { QUESTIONS } from "../../samples/home";

export function AccordionDemo() {
  return (
    <div className="flex max-w-200 flex-col gap-8">
      <Accordion defaultValue={[QUESTIONS[0]?.question ?? ""]}>
        {QUESTIONS.map(({ question, answer }) => (
          <AccordionItem key={question} value={question} title={question}>
            {answer}
          </AccordionItem>
        ))}
      </Accordion>
      {/* 放进卡片，去掉自己的底；标题右边放标签 */}
      <Card>
        <CardTitle>账单和发票</CardTitle>
        <Accordion single className="rounded-none bg-transparent p-0 shadow-none">
          <AccordionItem value="invoice" title="怎么开发票？" trailing={<Tag tone="brand">新</Tag>}>
            付款后在“账单”里点“开发票”，10 分钟内发到邮箱。
          </AccordionItem>
          <AccordionItem value="refund" title="能退款吗？">
            按年付费的，30 天内可以退。
          </AccordionItem>
        </Accordion>
      </Card>
    </div>
  );
}
