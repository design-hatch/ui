import { useState } from "react";
import { Field } from "@ui/admin/field";
import { NumberField } from "@ui/admin/number-field";
import { Radio, RadioGroup } from "@ui/admin/radio";
import { SelectField } from "@ui/admin/select-field";
import { Switch } from "@ui/admin/switch";
import { TextField } from "@ui/admin/text-field";
import { Row } from "../../row";

const DEPARTMENTS = [{ value: "product", label: "产品部" }];

export function FieldDemo() {
  const [email, setEmail] = useState("zhangsan@");
  const [on, setOn] = useState(true);
  const wrong = !/^\S+@\S+\.\S+$/.test(email);
  return (
    <>
      <Row label="标签在上">
        <Field label="名称" required description="会显示在报表里" className="w-80">
          <TextField placeholder="请输入名称" />
        </Field>
      </Row>
      <Row label="错误">
        <Field
          label="邮箱"
          help="用来接收审批提醒"
          error={wrong ? "请输入完整的邮箱地址" : undefined}
          className="w-80"
        >
          <TextField value={email} onValueChange={setEmail} />
        </Field>
      </Row>
      <Row label="标签在左">
        <div className="flex w-100 flex-col gap-4">
          <Field label="联系电话" layout="left" optional>
            <TextField placeholder="请输入电话" />
          </Field>
          <Field label="接收通知" layout="left" description="关闭后只在站内提醒">
            <Switch checked={on} onCheckedChange={setOn} className="my-1" />
          </Field>
        </div>
      </Row>
      <Row label="整项禁用">
        <div className="flex w-100 flex-col gap-4">
          <Field label="名称" layout="left" disabled>
            <TextField defaultValue="季度经营报表" />
          </Field>
          <Field label="数量" layout="left" disabled>
            <NumberField value={12} onValueChange={() => {}} />
          </Field>
          <Field label="部门" layout="left" disabled>
            <SelectField options={DEPARTMENTS} value="product" onValueChange={() => {}} />
          </Field>
          <Field label="可见范围" layout="left" disabled>
            <RadioGroup value="all" onValueChange={() => {}} layout="horizontal" className="my-1.5">
              <Radio value="all">所有人</Radio>
              <Radio value="team">本部门</Radio>
            </RadioGroup>
          </Field>
          <Field label="接收通知" layout="left" disabled>
            <Switch checked onCheckedChange={() => {}} className="my-1" />
          </Field>
        </div>
      </Row>
    </>
  );
}
