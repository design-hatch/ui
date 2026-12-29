import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Row, White } from "../../row";

const Pair = (props: { disabled?: boolean; loading?: boolean }) => (
  <>
    <Switch aria-label="关" {...props} />
    <Switch aria-label="开" defaultChecked {...props} />
  </>
);

export function SwitchDemo() {
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Row label="默认">
        <Pair />
      </Row>
      <Row label="禁用">
        <Pair disabled />
      </Row>
      <Row label="加载">
        <Pair loading />
      </Row>
      <White>
        <label className="flex max-w-110 items-center gap-4 text-ui-lg text-ui-text-primary">
          <span className="flex-1">统计访问情况，点了以后保存 1 秒</span>
          <Switch
            checked={checked}
            loading={saving}
            onCheckedChange={(next) => {
              setChecked(next);
              setSaving(true);
              setTimeout(() => setSaving(false), 1000);
            }}
          />
        </label>
      </White>
    </div>
  );
}
