import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Row } from "../../row";

export function SwitchDemo() {
  const [on, setOn] = useState(true);
  const [saving, setSaving] = useState(false);
  const change = (next: boolean) => {
    setSaving(true);
    setTimeout(() => {
      setOn(next);
      setSaving(false);
    }, 1200);
  };
  return (
    <>
      {[false, true].map((value) => (
        <Row key={String(value)} label={value ? "开" : "关"}>
          <Switch defaultChecked={value} aria-label="默认" />
          <Switch checked={value} loading aria-label="加载中" />
          <Switch checked={value} disabled aria-label="禁用" />
          <fieldset disabled className="flex">
            <Switch defaultChecked={value} aria-label="整组禁用" />
          </fieldset>
        </Row>
      ))}
      <Row label="走一遍">
        <Switch
          checked={on}
          onCheckedChange={change}
          loading={saving}
          aria-labelledby="switch-demo-name"
        />
        <span id="switch-demo-name" className="text-ui-sm">
          开机时启动
        </span>
        <span className="text-ui-sm text-ui-text-secondary">
          {saving ? "正在保存" : on ? "已打开" : "已关闭"}
        </span>
      </Row>
    </>
  );
}
