import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Row } from "../../row";

export function SwitchDemo() {
  const [on, setOn] = useState(true);
  const [saving, setSaving] = useState(false);
  const save = (next: boolean) => {
    setSaving(true);
    setTimeout(() => {
      setOn(next);
      setSaving(false);
    }, 1200);
  };
  return (
    <>
      {(["md", "sm"] as const).map((size) => (
        <Row key={size} label={size === "md" ? "大" : "小"}>
          <Switch aria-label="启用" size={size} checked={on} onCheckedChange={setOn} />
          <Switch aria-label="启用" size={size} checked={!on} onCheckedChange={() => setOn(!on)} />
          <Switch aria-label="正在保存" size={size} checked loading onCheckedChange={() => {}} />
          <Switch aria-label="不能改" size={size} checked disabled onCheckedChange={() => {}} />
          <Switch
            aria-label="不能改"
            size={size}
            checked={false}
            disabled
            onCheckedChange={() => {}}
          />
        </Row>
      ))}
      <Row label="保存完再变">
        <Switch aria-label="接收通知" checked={on} loading={saving} onCheckedChange={save} />
      </Row>
    </>
  );
}
