import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { OptionCard } from "@/components/ui/option-card";
import { RadioGroup } from "@/components/ui/radio";
import { Row } from "../../row";

const CONTENTS = [
  { value: "chart", title: "图表", description: "按当前筛选条件生成图片。" },
  { value: "detail", title: "明细数据", description: "每一行都导出，单独放在一个表里。" },
];

export function OptionCardDemo() {
  const [role, setRole] = useState("editor");
  const [way, setWay] = useState<string | null>(null);
  const [picked, setPicked] = useState<readonly string[]>(["chart"]);
  return (
    <>
      <Row label="单选">
        <RadioGroup aria-label="角色" value={role} onValueChange={setRole}>
          <OptionCard
            value="admin"
            title="管理员"
            description="能管理成员和所有设置。"
            className="w-70"
          />
          <OptionCard
            value="editor"
            title="编辑者"
            description="能新建和修改内容，不能管理成员。"
            className="w-70"
          />
          <OptionCard
            value="owner"
            title="所有者"
            description="只能由现在的所有者转让。"
            disabled
            className="w-70"
          />
        </RadioGroup>
      </Row>
      <Row label="多选">
        {CONTENTS.map(({ value, ...card }) => (
          <OptionCard
            key={value}
            {...card}
            checked={picked.includes(value)}
            onCheckedChange={(checked) =>
              setPicked(checked ? [...picked, value] : picked.filter((item) => item !== value))
            }
            className="w-70"
          />
        ))}
        <OptionCard
          title="附件"
          description="超过 1 GB，暂时不能导出。"
          checked={false}
          disabled
          onCheckedChange={() => {}}
          className="w-70"
        />
      </Row>
      <Row label="在表单里">
        <FormItem
          label="导出方式"
          required
          error={way === null ? "请选择导出方式" : undefined}
          className="w-140"
        >
          <RadioGroup value={way} onValueChange={setWay}>
            <div className="grid grid-cols-2 gap-3">
              <OptionCard value="now" title="马上导出" description="完成后直接下载。" />
              <OptionCard value="mail" title="发到邮箱" description="数据多时用，完成后通知你。" />
            </div>
          </RadioGroup>
        </FormItem>
      </Row>
    </>
  );
}
