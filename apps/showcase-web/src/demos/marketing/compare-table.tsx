import { CompareTable } from "@/components/ui/compare-table";
import { COMPARE, PLANS } from "../../samples/pricing";

export function CompareTableDemo() {
  return (
    <div className="flex flex-col gap-10">
      <CompareTable label="三个方案逐项对比" plans={PLANS} groups={COMPARE} />
      {/* 四档，字有长有短，最后一档的“外部访客”没有写 */}
      <CompareTable
        label="四个方案逐项对比"
        plans={[
          { value: "solo", name: "个人版", action: { label: "免费开始", href: "#compare-table" } },
          ...PLANS.slice(1),
          { value: "campus", name: "教育和公益版", price: "团队版的半价" },
        ]}
        groups={[
          {
            rows: [
              {
                name: "同一时间最多能有多少人编辑同一份文档",
                values: {
                  solo: "1 人",
                  team: "50 人",
                  business: "不限，超过 500 人时建议分成几份",
                  campus: "50 人",
                },
              },
              {
                name: "成员权限",
                values: { solo: false, team: true, business: true, campus: true },
              },
              { name: "外部访客", values: { solo: "2 人", team: "不限", business: "不限" } },
            ],
          },
        ]}
      />
    </div>
  );
}
