import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { Row } from "../../row";

export function ChartTooltipDemo() {
  return (
    <>
      <Row label="几个系列">
        <ChartTooltip
          title="2026-12"
          items={[
            { key: "web", name: "网页", value: "9,860", color: "var(--color-ui-chart-1)" },
            { key: "app", name: "应用", value: "6,200", color: "var(--color-ui-chart-2)" },
            { key: "partner", name: "合作方", value: "—", color: "var(--color-ui-chart-3)" },
          ]}
        />
      </Row>
      <Row label="没有色块">
        <ChartTooltip
          title="周三 14 点"
          items={[{ key: "visits", name: "访问量", value: "428" }]}
        />
      </Row>
      <Row label="名称太长">
        <ChartTooltip
          title="2026-12"
          items={[
            {
              key: "long",
              name: "华东大区线下门店和经销商的合计销售额",
              value: "1,284,600",
              color: "var(--color-ui-chart-1)",
            },
          ]}
        />
      </Row>
    </>
  );
}
