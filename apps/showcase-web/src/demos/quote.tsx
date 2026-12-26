import { Quote } from "@/components/ui/quote";

export function QuoteDemo() {
  return (
    <div className="flex max-w-180 flex-col gap-8">
      <Quote source="周宁，项目经理">
        会议最大的成本不是时间，而是散会以后没人记得刚才决定了什么。
      </Quote>
      <Quote variant="featured" source="周宁，项目经理">
        先写下来，再讨论。
        <br />
        就这一个改变，每周少开三个会。
      </Quote>
    </div>
  );
}
