import { ChevronDown, Plus } from "lucide-react";
import { useState } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

const VARIANTS: [ButtonVariant, string][] = [
  ["primary", "主要"],
  ["secondary", "次要"],
  ["outline", "描边"],
  ["ghost", "文字"],
  ["danger", "危险"],
  ["danger-solid", "危险实色"],
];

export function ButtonDemo() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success("已保存");
    }, 1500);
  };
  return (
    <>
      {VARIANTS.map(([variant, label]) => (
        <Row key={variant} label={label}>
          <Button variant={variant}>按钮</Button>
          <Button variant={variant} icon={Plus}>
            带图标
          </Button>
          <Button variant={variant} trailingIcon={ChevronDown}>
            更多
          </Button>
          <Button variant={variant} loading>
            加载中
          </Button>
          <Button variant={variant} disabled>
            禁用
          </Button>
          <Button variant={variant} size="sm">
            小
          </Button>
          <Button variant={variant} size="lg">
            大
          </Button>
        </Row>
      ))}
      <Row label="走一遍">
        <Button loading={saving} onClick={save}>
          {saving ? "正在保存" : "保存"}
        </Button>
      </Row>
    </>
  );
}
