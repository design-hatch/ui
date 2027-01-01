import { useState } from "react";
import { ComboBox } from "@ui/desktop/combo-box";
import { Row } from "../../row";
import { CITIES, CITY_GROUPS } from "../../samples/canvas-cities";

const COMBO_CARD =
  "grid w-full max-w-200 grid-cols-3 gap-6 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6";
const COMBO_TEXT = { label: "城市", description: "可以输入拼音", options: CITIES };
const COMBO_MISMATCH = "没有这个城市，请从列表里选";
const COMBO_MANY = ["shanghai", "hangzhou", "nanjing", "suzhou", "chengdu"];

export function ComboBoxDemo() {
  const [city, setCity] = useState<string | null>("shanghai");
  const [cities, setCities] = useState<string[]>(["shanghai", "hangzhou"]);
  const [sent, setSent] = useState("还没提交");
  return (
    <>
      <Row label="单选">
        <div className={COMBO_CARD}>
          <ComboBox {...COMBO_TEXT} />
          <ComboBox {...COMBO_TEXT} defaultValue="shanghai" />
          <ComboBox {...COMBO_TEXT} required error="请选择城市" />
          <ComboBox {...COMBO_TEXT} defaultValue="shanghai" disabled />
          <fieldset disabled>
            <ComboBox {...COMBO_TEXT} defaultValue="shanghai" description="整组禁用" />
          </fieldset>
          <ComboBox
            {...COMBO_TEXT}
            defaultValue="lhasa"
            missingLabel="拉萨"
            description="选中的已经不在列表里"
          />
        </div>
      </Row>
      <Row label="多选">
        <div className={COMBO_CARD}>
          <ComboBox {...COMBO_TEXT} multiple />
          <ComboBox {...COMBO_TEXT} multiple defaultValue={COMBO_MANY.slice(0, 2)} />
          <ComboBox {...COMBO_TEXT} multiple defaultValue={COMBO_MANY} />
          <ComboBox
            {...COMBO_TEXT}
            multiple
            defaultValue={CITIES.map(({ value }) => value)}
            description="超过三行，在框里滚"
          />
          <ComboBox {...COMBO_TEXT} multiple defaultValue={COMBO_MANY} disabled />
          <ComboBox {...COMBO_TEXT} multiple defaultValue={COMBO_MANY} error="最多选 3 个" />
        </div>
      </Row>
      <Row label="能操作的">
        <form
          className={COMBO_CARD}
          onSubmit={(event) => {
            event.preventDefault();
            const entries = [...new FormData(event.currentTarget)];
            setSent(entries.map(([name, value]) => `${name}=${String(value)}`).join("，"));
          }}
        >
          <ComboBox
            label="出发城市"
            description={`现在是 ${city ?? "空的"}`}
            options={CITY_GROUPS}
            value={city}
            onValueChange={setCity}
            mismatchText={COMBO_MISMATCH}
            name="from"
          />
          <ComboBox
            label="途经城市"
            description={`选了 ${cities.length} 个`}
            options={CITY_GROUPS}
            multiple
            value={cities}
            onValueChange={setCities}
            name="via"
          />
          <ComboBox
            label="到达城市"
            description="不受控，重置后回到默认"
            options={CITIES}
            defaultValue="beijing"
            mismatchText={COMBO_MISMATCH}
            name="to"
          />
          <div className="col-span-full flex items-center gap-3 text-ui-sm text-ui-text-secondary">
            <button type="submit" className="rounded-ui-md bg-ui-bg-sunken px-3 py-1.5">
              提交
            </button>
            <button type="reset" className="rounded-ui-md bg-ui-bg-sunken px-3 py-1.5">
              重置
            </button>
            {sent}
          </div>
        </form>
      </Row>
      <Row label="窗口底色上">
        <ComboBox label="城市" labelHidden options={CITIES} />
      </Row>
    </>
  );
}
