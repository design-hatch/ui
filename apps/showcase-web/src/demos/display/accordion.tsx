import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { QUESTIONS } from "../../samples/home";

export function AccordionDemo() {
  return (
    <Accordion defaultValue={[QUESTIONS[0]?.question ?? ""]} className="max-w-200">
      {QUESTIONS.map(({ question, answer }) => (
        <AccordionItem key={question} value={question} title={question}>
          {answer}
        </AccordionItem>
      ))}
    </Accordion>
  );
}
