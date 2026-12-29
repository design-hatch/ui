import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { Row } from "../../row";

type Scope = "all" | "team" | "self";

export function RadioDemo() {
  const [scope, setScope] = useState<Scope>("all");
  const [cycle, setCycle] = useState<string | null>(null);
  const noop = () => {};
  return (
    <>
      <Row label="竖着排">
        <RadioGroup aria-label="谁能看到" value={scope} onValueChange={setScope} className="pt-1">
          <Radio value="all">所有人</Radio>
          <Radio value="team" description="包括下级部门">
            本部门
          </Radio>
          <Radio value="self">仅自己</Radio>
          <Radio value="public" disabled>
            公开到网上
          </Radio>
        </RadioGroup>
      </Row>
      <Row label="横着排">
        <RadioGroup
          aria-label="谁能看到"
          layout="horizontal"
          value={scope}
          onValueChange={setScope}
          className="pt-1"
        >
          <Radio value="all">所有人</Radio>
          <Radio value="team">本部门</Radio>
          <Radio value="self">仅自己</Radio>
        </RadioGroup>
      </Row>
      <Row label="错误">
        <RadioGroup
          aria-label="结算周期"
          layout="horizontal"
          value="month"
          onValueChange={noop}
          error
          className="pt-1"
        >
          <Radio value="week">未选</Radio>
          <Radio value="month">已选</Radio>
        </RadioGroup>
      </Row>
      <Row label="禁用">
        <RadioGroup
          aria-label="结算周期"
          layout="horizontal"
          value="month"
          onValueChange={noop}
          disabled
          className="pt-1"
        >
          <Radio value="week">未选</Radio>
          <Radio value="month">已选</Radio>
        </RadioGroup>
      </Row>
      <Row label="在表单里">
        <FormItem
          label="结算周期"
          required
          description="下个月开始生效"
          error={cycle === null ? "请选择结算周期" : undefined}
        >
          <RadioGroup layout="horizontal" value={cycle} onValueChange={setCycle}>
            <Radio value="week">每周</Radio>
            <Radio value="month">每月</Radio>
            <Radio value="quarter">每季度</Radio>
          </RadioGroup>
        </FormItem>
      </Row>
    </>
  );
}
