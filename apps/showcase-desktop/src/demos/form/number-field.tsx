import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { NumberField } from "@ui/desktop/number-field";
import { Row } from "../../row";

const NUMBER_CARD =
  "flex max-w-180 flex-col gap-5 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm";
const NUMBER_WIDTH = { label: "宽度", unit: "px", min: 1, max: 200, description: "1 到 200" };

export function NumberFieldDemo() {
  const [width, setWidth] = useState<number | null>(120);
  const [saved, setSaved] = useState<number | null>(120);
  const [x, setX] = useState<number | null>(24);
  const [locked, setLocked] = useState(false);
  const [sent, setSent] = useState("");
  return (
    <>
      <div className={NUMBER_CARD}>
        <div className="grid grid-cols-3 gap-5">
          <NumberField {...NUMBER_WIDTH} defaultValue={120} />
          <NumberField {...NUMBER_WIDTH} defaultValue={200} />
          <NumberField {...NUMBER_WIDTH} placeholder="自动" />
          <NumberField {...NUMBER_WIDTH} defaultValue={240} error="不能超过 200" required />
          <NumberField {...NUMBER_WIDTH} defaultValue={120} disabled />
          <NumberField {...NUMBER_WIDTH} defaultValue={120} readOnly />
          <NumberField
            label="缩放"
            step={0.25}
            min={0}
            defaultValue={1.5}
            description="一次 0.25"
          />
          <NumberField label="位置" prefix="X" unit="px" defaultValue={-24} />
        </div>
      </div>
      <div className={NUMBER_CARD}>
        <Row label="不带加减">
          <NumberField compact label="水平位置" prefix="X" defaultValue={120} className="w-24" />
          <NumberField compact label="垂直位置" prefix="Y" placeholder="多个值" className="w-24" />
          <NumberField
            compact
            label="宽度"
            prefix="宽"
            defaultValue={240}
            error="不能超过 200"
            className="w-24"
          />
          <NumberField
            compact
            label="高度"
            prefix="高"
            defaultValue={120}
            disabled
            className="w-24"
          />
          <NumberField compact label="圆角" unit="px" defaultValue={8} className="w-24" />
        </Row>
      </div>
      <div className={NUMBER_CARD}>
        <Row label="改了会怎样">
          <NumberField
            {...NUMBER_WIDTH}
            value={width}
            onValueChange={setWidth}
            onValueCommitted={setSaved}
            className="w-50"
          />
          <NumberField
            compact
            label="X"
            prefix="X"
            value={x}
            onValueChange={setX}
            className="w-24 self-center"
          />
          <Button variant="secondary" className="self-center" onClick={() => setWidth(64)}>
            从外面改成 64
          </Button>
          <output className="self-center text-ui-xs text-ui-text-secondary">
            正在写 {String(width)}，写完的是 {String(saved)}，X 是 {String(x)}
          </output>
        </Row>
      </div>
      <form
        className={NUMBER_CARD}
        onSubmit={(event) => {
          event.preventDefault();
          setSent([...new FormData(event.currentTarget)].map((pair) => pair.join("=")).join("，"));
        }}
        onReset={() => setSent("")}
      >
        <fieldset disabled={locked}>
          <NumberField {...NUMBER_WIDTH} name="width" defaultValue={80} className="w-50" />
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit">提交</Button>
          <Button type="reset" variant="secondary">
            重置
          </Button>
          <Button variant="ghost" onClick={() => setLocked(!locked)}>
            {locked ? "解除禁用" : "禁用整张表单"}
          </Button>
        </div>
        <output className="text-ui-xs text-ui-text-secondary">{sent}</output>
      </form>
      <div className="flex">
        <NumberField label="窗口底色上" defaultValue={120} className="w-50" />
      </div>
    </>
  );
}
