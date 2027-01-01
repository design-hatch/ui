import { ChevronDown, Plus } from "lucide-react";
import { useState } from "react";
import { Button, type ButtonVariant } from "@ui/desktop/button";
import { Row } from "../../row";

const BUTTON_VARIANTS: [ButtonVariant, string][] = [
  ["primary", "主要"],
  ["secondary", "次要"],
  ["ghost", "文字"],
  ["danger", "危险"],
];

export function ButtonDemo() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        {BUTTON_VARIANTS.map(([variant, label]) => (
          <Row key={variant} label={label}>
            <Button variant={variant}>按钮</Button>
            <Button variant={variant} icon={Plus}>
              带图标
            </Button>
            <Button variant={variant} trailing={<ChevronDown size={16} />}>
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
      </div>
      <Row label="窗口底色上">
        <Button variant="secondary">按钮</Button>
        <Button variant="secondary" icon={Plus}>
          带图标
        </Button>
        <Button variant="secondary" loading>
          加载中
        </Button>
        <Button variant="secondary" disabled>
          禁用
        </Button>
      </Row>
      <Row label="点了去别处">
        <Button variant="secondary" href="https://example.com" external>
          打开网站
        </Button>
        <Button variant="secondary" href="https://example.com" external disabled>
          禁用
        </Button>
      </Row>
      <Row label="走一遍">
        <Button loading={saving} onClick={save}>
          {saving ? "正在保存" : "保存"}
        </Button>
      </Row>
    </>
  );
}
