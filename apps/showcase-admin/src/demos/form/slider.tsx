import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { NumberField } from "@/components/ui/number-field";
import { Slider, type SliderRange } from "@/components/ui/slider";
import { Row } from "../../row";

export function SliderDemo() {
  const [volume, setVolume] = useState(50);
  const [range, setRange] = useState<SliderRange>([25, 70]);
  const [discount, setDiscount] = useState(85);
  const [age, setAge] = useState<SliderRange>([20, 40]);
  const noop = () => {};
  return (
    <>
      <Row label="单值">
        <Slider aria-label="音量" value={volume} onValueChange={setVolume} className="w-60" />
      </Row>
      <Row label="范围">
        <Slider aria-label="价格" value={range} onValueChange={setRange} className="w-60" />
        <span className="font-ui-number text-ui-sm text-ui-text-secondary">{range.join("–")}</span>
      </Row>
      <Row label="禁用">
        <Slider aria-label="音量" value={50} onValueChange={noop} disabled className="w-60" />
        <Slider aria-label="价格" value={[25, 70]} onValueChange={noop} disabled className="w-60" />
      </Row>
      <Row label="配数字框">
        <Slider
          aria-label="折扣"
          min={10}
          step={5}
          value={discount}
          onValueChange={setDiscount}
          formatValue={(value) => `${value}%`}
          className="w-60"
        />
        <NumberField
          aria-label="折扣"
          type="unit"
          unit="%"
          min={10}
          max={100}
          value={discount}
          onValueChange={(value) => setDiscount(value ?? 10)}
          className="w-24"
        />
      </Row>
      <Row label="在表单里">
        <FormItem label="年龄范围" description="只推给这个范围里的人" className="w-80">
          <Slider value={age} onValueChange={setAge} formatValue={(value) => `${value} 岁`} />
        </FormItem>
      </Row>
    </>
  );
}
