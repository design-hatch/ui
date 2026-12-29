import { useState } from "react";
import { Legend } from "@/components/ui/legend";
import { Row } from "../../row";
import { CHANNELS } from "../../samples/chart";

const VALUES = ["52%", "33%", "15%"];
const WITH_VALUES = CHANNELS.map((item, index) => ({ ...item, value: VALUES[index] }));

export function LegendDemo() {
  const [hidden, setHidden] = useState<string[]>([]);
  return (
    <>
      <Row label="横着排">
        <Legend items={CHANNELS} />
      </Row>
      <Row label="点了隐藏">
        <Legend items={CHANNELS} hidden={hidden} onHiddenChange={setHidden} />
      </Row>
      <Row label="竖着排">
        <Legend type="vertical" items={WITH_VALUES} hidden={hidden} onHiddenChange={setHidden} />
      </Row>
      <Row label="名称太长">
        <Legend
          type="vertical"
          items={[
            { key: "a", name: "华东大区线下门店和经销商合计", value: "64%" },
            { key: "b", name: "网页", value: "36%" },
          ]}
        />
      </Row>
    </>
  );
}
