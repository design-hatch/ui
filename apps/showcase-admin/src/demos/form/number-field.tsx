import { useState } from "react";
import { Field } from "@ui/admin/field";
import { NumberField } from "@ui/admin/number-field";
import { Row } from "../../row";

export function NumberFieldDemo() {
  const [count, setCount] = useState<number | null>(12);
  const [price, setPrice] = useState<number | null>(1280);
  const [rate, setRate] = useState<number | null>(2.5);
  const [copies, setCopies] = useState<number | null>(1);
  const [stock, setStock] = useState<number | null>(null);
  const noop = () => {};
  return (
    <>
      <Row label="上下箭头">
        <NumberField aria-label="数量" value={count} onValueChange={setCount} className="w-40" />
        <NumberField
          aria-label="单价"
          leading="¥"
          decimals={2}
          min={0}
          value={price}
          onValueChange={setPrice}
          className="w-40"
        />
      </Row>
      <Row label="带单位">
        <NumberField
          aria-label="金额"
          variant="plain"
          trailing="元"
          decimals={2}
          min={0}
          value={price}
          onValueChange={setPrice}
          className="w-40"
        />
        <NumberField
          aria-label="比例"
          variant="plain"
          trailing="%"
          step={0.5}
          min={0}
          max={100}
          align="right"
          value={rate}
          onValueChange={setRate}
          className="w-40"
        />
      </Row>
      <Row label="左右加减">
        <NumberField
          aria-label="份数"
          variant="inline"
          min={1}
          max={20}
          value={copies}
          onValueChange={setCopies}
        />
        <span className="text-ui-sm text-ui-text-secondary">1 到 20</span>
      </Row>
      <Row label="手机上的表单里">
        <NumberField
          size="lg"
          aria-label="数量"
          value={count}
          onValueChange={setCount}
          className="w-40"
        />
        <NumberField
          size="lg"
          aria-label="金额"
          variant="plain"
          leading="¥"
          trailing="元"
          decimals={2}
          min={0}
          value={price}
          onValueChange={setPrice}
          className="w-40"
        />
      </Row>
      <Row label="错误">
        <NumberField aria-label="数量" error value={12} onValueChange={noop} className="w-40" />
        <NumberField
          aria-label="金额"
          variant="plain"
          trailing="元"
          error
          value={1280}
          onValueChange={noop}
          className="w-40"
        />
        <NumberField aria-label="份数" variant="inline" error value={12} onValueChange={noop} />
      </Row>
      <Row label="禁用">
        <NumberField aria-label="数量" disabled value={12} onValueChange={noop} className="w-40" />
        <NumberField
          aria-label="金额"
          variant="plain"
          trailing="元"
          disabled
          value={1280}
          onValueChange={noop}
          className="w-40"
        />
        <NumberField aria-label="份数" variant="inline" disabled value={12} onValueChange={noop} />
      </Row>
      <Row label="在表单里">
        <Field
          label="库存"
          required
          description="0 到 9999"
          error={stock === null ? "请填写库存" : undefined}
          className="w-80"
        >
          <NumberField
            min={0}
            max={9999}
            placeholder="请输入"
            value={stock}
            onValueChange={setStock}
          />
        </Field>
      </Row>
    </>
  );
}
